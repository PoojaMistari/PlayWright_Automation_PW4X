import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import fs from 'node:fs';
import path from 'node:path';

type ReportTest = {
  title: string;
  suite: string;
  file: string;
  line: number;
  status: TestResult['status'];
  startTime: Date;
  duration: number;
  retry: number;
  tags: string[];
  error?: string;
  screenshots: { name: string; path: string }[];
  video?: string;
  trace?: string;
};

class CustomReporter implements Reporter {
  private readonly reportDirectory = path.resolve(process.cwd(), 'tta-report');
  private readonly tests: ReportTest[] = [];
  private startedAt = new Date();
  private endedAt = new Date();
  private runId = '';
  private browserName = 'chromium';
  private workers = 1;

  onBegin(config: FullConfig, _suite: Suite): void {
    this.startedAt = new Date();
    this.runId = this.createRunId(this.startedAt);
    this.browserName = config.projects[0]?.name || this.browserName;
    this.workers = config.workers;
    for (const directory of ['screenshots', 'videos', 'traces']) {
      fs.mkdirSync(path.join(this.reportDirectory, directory), { recursive: true });
    }
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const screenshots: ReportTest['screenshots'] = [];
    let video: string | undefined;
    let trace: string | undefined;

    for (const [index, attachment] of result.attachments.entries()) {
      let directory: string;
      let extension: string;
      if (attachment.contentType === 'image/png') {
        directory = 'screenshots';
        extension = 'png';
      } else if (attachment.contentType === 'video/webm') {
        directory = 'videos';
        extension = 'webm';
      } else if (attachment.name === 'trace' && attachment.contentType === 'application/zip') {
        directory = 'traces';
        extension = 'zip';
      } else {
        continue;
      }

      const filename = `${this.tests.length + 1}-${index + 1}.${extension}`;
      const destination = path.join(this.reportDirectory, directory, filename);
      if (attachment.path) {
        fs.copyFileSync(attachment.path, destination);
      } else if (attachment.body) {
        fs.writeFileSync(destination, attachment.body);
      } else {
        continue;
      }

      const relativePath = `${directory}/${filename}`;
      if (directory === 'screenshots') {
        screenshots.push({
          name: attachment.name || `Screenshot ${screenshots.length + 1}`,
          path: relativePath,
        });
      } else if (directory === 'videos') {
        video = relativePath;
      } else {
        trace = relativePath;
      }
    }

    this.tests.push({
      title: test.title,
      suite: test.parent.title || this.browserName,
      file: path.relative(process.cwd(), test.location.file),
      line: test.location.line,
      status: result.status,
      startTime: result.startTime,
      duration: result.duration,
      retry: result.retry,
      tags: test.tags,
      error: result.error?.message,
      screenshots,
      video,
      trace,
    });
  }

  onEnd(_result: FullResult): void {
    this.endedAt = new Date();
    const reportPath = path.join(this.reportDirectory, `report_${this.runId}.html`);
    fs.mkdirSync(this.reportDirectory, { recursive: true });
    fs.writeFileSync(reportPath, this.renderReport());
    fs.writeFileSync(
      path.join(this.reportDirectory, 'index.html'),
      this.renderIndex(path.basename(reportPath)),
    );
    console.log(`HTML report generated: ${reportPath}`);
  }

  private createRunId(date: Date): string {
    const twoDigits = (value: number): string => String(value).padStart(2, '0');
    return `${date.getFullYear()}${twoDigits(date.getMonth() + 1)}${twoDigits(date.getDate())}_${twoDigits(date.getHours())}${twoDigits(date.getMinutes())}${twoDigits(date.getSeconds())}`;
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, character => {
      const replacements: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };
      return replacements[character];
    });
  }

  private formatTime(date: Date): string {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }

  private formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    return minutes > 0 ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
  }

  private renderReport(): string {
    const counts = {
      passed: this.tests.filter(test => test.status === 'passed').length,
      failed: this.tests.filter(test => test.status === 'failed' || test.status === 'timedOut').length,
      skipped: this.tests.filter(test => test.status === 'skipped' || test.status === 'interrupted').length,
    };
    const flaky = this.tests.filter(test => test.retry > 0 && test.status === 'passed').length;
    const total = this.tests.length;
    const passRate = total ? ((counts.passed / total) * 100).toFixed(1) : '0.0';
    const reportDuration = this.formatDuration(this.endedAt.getTime() - this.startedAt.getTime());
    const rows = this.tests.map(test => {
      const status = test.status === 'timedOut'
        ? 'failed'
        : test.status === 'interrupted'
          ? 'skipped'
          : test.status;
      const statusIcon = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⏭️';
      const priorityTag = test.tags.find(tag => /^@?P[0-2]$/i.test(tag));
      const priority = priorityTag ? priorityTag.replace('@', '').toUpperCase() : this.browserName;
      const groups = [
        priorityTag ? priorityTag.replace('@', '').toLowerCase() : '',
        test.tags.some(tag => /@?smoke/i.test(tag)) ? 'smoke' : '',
      ].filter(Boolean).join(',');
      const started = test.startTime;
      const ended = new Date(started.getTime() + test.duration);
      const screenshots = test.screenshots.map(screenshot =>
        `<a class="media-link" href="${this.escapeHtml(screenshot.path)}" target="_blank">📷 ${this.escapeHtml(screenshot.name)}</a>`,
      ).join(' ');
      const tags = test.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join(' ');
      const error = test.error
        ? `<details><summary>View error</summary><pre>${this.escapeHtml(test.error)}</pre></details>`
        : '';

      return `<tr class="test-row" data-status="${status}" data-groups="${groups}">
        <td>${this.tests.indexOf(test) + 1}</td>
        <td>${this.escapeHtml(test.suite)}</td>
        <td class="test-title">${this.escapeHtml(test.title)}${error}</td>
        <td>${this.escapeHtml(process.env.TEST_AUTHOR || 'TTA-QA')}</td>
        <td>${this.escapeHtml(priority)}</td>
        <td>${tags || '—'}</td>
        <td class="file-cell">${this.escapeHtml(test.file)}:${test.line}</td>
        <td>${this.formatTime(started)}</td>
        <td>${this.formatTime(ended)}</td>
        <td>${this.formatDuration(test.duration)}${test.retry ? `<small>Retry ${test.retry}</small>` : ''}</td>
        <td><span class="status ${status}">${statusIcon} ${this.escapeHtml(status)}</span></td>
        <td>${screenshots || 'N/A'}</td>
        <td>${test.video ? `<a class="media-link" href="${this.escapeHtml(test.video)}" target="_blank">▶ Play</a>` : 'N/A'}</td>
        <td>${test.trace ? `<a class="media-link" href="${this.escapeHtml(test.trace)}" target="_blank">View</a>` : 'N/A'}</td>
      </tr>`;
    }).join('\n');

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>TTA Automation Report</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;background:#eff8f6;color:#253247;font:14px/1.45 Inter,"Segoe UI",Arial,sans-serif}
    .hero{height:136px;display:grid;place-content:center;text-align:center;color:#fff;background:linear-gradient(115deg,#079872,#168f99)}
    .hero h1{font-size:28px;line-height:1.2;margin:0 0 12px;font-weight:750}
    .hero p{margin:0;color:#d9fff3;font-size:14px}
    main{width:min(1284px,calc(100% - 40px));margin:24px auto 56px}
    .summary{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px;margin-bottom:24px}
    .stat{min-height:94px;padding:15px 20px;background:#fff;border-radius:11px;border-left:3px solid #06a878;box-shadow:0 3px 6px #12203318}
    .stat strong{display:block;font-size:30px;line-height:1.25;color:#202d42}
    .stat span{font-size:11px;color:#61718b;letter-spacing:.55px;text-transform:uppercase}
    .stat.passed{border-color:#13c476}.stat.failed{border-color:#ff4d59}.stat.skipped{border-color:#9babc0}
    .metadata,.filters{display:flex;align-items:center;gap:20px;flex-wrap:wrap;padding:16px 20px;background:#fff;border-radius:11px;box-shadow:0 3px 6px #12203318}
    .metadata{min-height:63px;margin-bottom:19px}
    .meta-item{display:flex;align-items:center;gap:9px;white-space:nowrap}
    .meta-label{font-size:10px;font-weight:750;color:#73839d;letter-spacing:.5px}
    .meta-value{font-size:12px;font-weight:650}
    .badge{padding:5px 13px;border-radius:16px;background:#edf2f8;color:#43536c;font-size:11px;font-weight:700}
    .badge.env{background:#00a978;color:#fff}
    .tabs{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 13px}
    .tab{border:1px solid #cbd6e4;border-radius:7px;padding:9px 16px;background:#fff;color:#2d3b50;font:600 12px "Segoe UI",Arial,sans-serif;cursor:pointer}
    .tab.active{background:#079b70;border-color:#079b70;color:#fff}
    .filters{gap:23px;margin-bottom:19px;min-height:67px}
    .filter-group{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .filter-title{font-size:11px;color:#53627b;font-weight:750;margin-right:2px}
    .filter-option{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border:1px solid #dce4ef;border-radius:20px;background:#f8fafc;color:#465670;font-size:11px;cursor:pointer}
    .filter-option input{margin:0;accent-color:#00a978}
    .results-panel{background:#fff;border-radius:11px;box-shadow:0 3px 8px #12203318;overflow:hidden}
    .table-scroll{overflow:auto}
    table{width:100%;min-width:1320px;border-collapse:collapse;font-size:11px}
    thead{background:#253246;color:#fff;text-transform:uppercase}
    th,td{text-align:left;padding:13px 10px;white-space:nowrap}
    th{font-size:9px;letter-spacing:.25px}
    tbody tr{border-bottom:1px solid #e9eef3}
    tbody tr:hover{background:#f7fbfa}
    td{color:#44536b}
    td.test-title{min-width:230px;color:#1f2c42;font-weight:600;white-space:normal}
    td.file-cell{max-width:275px;overflow:hidden;text-overflow:ellipsis;color:#76869f;font:10px Consolas,monospace}
    .tag{display:inline-block;border:1px solid #00b67c;border-radius:13px;padding:3px 8px;color:#008d63;font-size:9px}
    .status{font-weight:700;text-transform:capitalize}.status.passed{color:#079b70}.status.failed{color:#e5484d}.status.skipped{color:#8391a6}
    .media-link{color:#078e6b;text-decoration:none}.media-link:hover{text-decoration:underline}
    small{display:block;color:#8090a6;font-size:9px}
    details{margin-top:5px;font-weight:400}summary{cursor:pointer;color:#b42318}pre{max-width:400px;white-space:pre-wrap;overflow-wrap:anywhere;background:#fff1f0;padding:10px;border-radius:5px}
    .empty-state{display:none;padding:38px;text-align:center;color:#6b7b93}
    footer{min-height:70px;display:grid;place-content:center;background:#253246;color:#d8e0eb;text-align:center;font-size:12px}
    footer strong{color:#00c28b}
    @media(max-width:900px){.summary{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:580px){main{width:calc(100% - 24px);margin-top:16px}.hero h1{font-size:23px}.summary{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.stat{padding:12px}.stat strong{font-size:25px}.metadata,.filters{gap:12px;padding:13px}}
  </style>
</head>
<body>
<header class="hero">
  <h1>🎭 TTA Automation Report</h1>
  <p>The Testing Academy - Playwright Framework</p>
</header>
<main>
  <section class="summary">
    <div class="stat"><strong>${total}</strong><span>Total tests</span></div>
    <div class="stat passed"><strong>${counts.passed}</strong><span>Passed</span></div>
    <div class="stat failed"><strong>${counts.failed}</strong><span>Failed</span></div>
    <div class="stat skipped"><strong>${counts.skipped}</strong><span>Skipped</span></div>
    <div class="stat"><strong>${passRate}%</strong><span>Pass rate</span></div>
    <div class="stat"><strong>${reportDuration}</strong><span>Duration</span></div>
  </section>
  <section class="metadata">
    <div class="meta-item"><span class="meta-label">ENVIRONMENT</span><span class="badge env">${this.escapeHtml((process.env.TEST_ENV || 'UAT').toUpperCase())}</span></div>
    <div class="meta-item"><span class="meta-label">BROWSER</span><span class="badge">🌐 ${this.escapeHtml(this.browserName.toUpperCase())}</span></div>
    <div class="meta-item"><span class="meta-label">PLATFORM</span><span class="meta-value">${process.platform === 'win32' ? 'Windows' : process.platform === 'darwin' ? 'Mac' : 'Linux'}</span></div>
    <div class="meta-item"><span class="meta-label">WORKERS</span><span class="meta-value">${this.workers}</span></div>
    <div class="meta-item"><span class="meta-label">RUN ID</span><span class="meta-value">${this.runId}</span></div>
    <div class="meta-item"><span class="meta-label">STARTED</span><span class="meta-value">${this.formatTime(this.startedAt)}</span></div>
  </section>
  <nav class="tabs" aria-label="Report sections">
    <button class="tab active" data-tab="results">📋 Test Results</button>
    <button class="tab" data-tab="ai-data">🤖 AI Data</button>
    <button class="tab" data-tab="ai-verdict">⚖️ AI Verdict</button>
    <button class="tab" data-tab="flaky">🔁 Flaky (${flaky})</button>
    <button class="tab" data-tab="self-heal">🩹 Self-Heal</button>
  </nav>
  <section class="filters" id="results-filters">
    <div class="filter-group">
      <span class="filter-title">🏷 PRIORITY:</span>
      <label class="filter-option"><input class="group-filter" type="checkbox" value="all" checked>All</label>
      <label class="filter-option"><input class="group-filter" type="checkbox" value="p0">P0</label>
      <label class="filter-option"><input class="group-filter" type="checkbox" value="p1">P1</label>
      <label class="filter-option"><input class="group-filter" type="checkbox" value="smoke">Smoke</label>
    </div>
    <div class="filter-group">
      <span class="filter-title">📊 STATUS:</span>
      <label class="filter-option"><input class="status-filter" type="checkbox" value="all" checked>All</label>
      <label class="filter-option"><input class="status-filter" type="checkbox" value="passed">✅ Passed</label>
      <label class="filter-option"><input class="status-filter" type="checkbox" value="failed">❌ Failed</label>
      <label class="filter-option"><input class="status-filter" type="checkbox" value="skipped">⏭ Skipped</label>
    </div>
  </section>
  <section class="results-panel" data-panel="results">
    <div class="table-scroll">
      <table>
        <thead><tr><th>S.No</th><th>Suite</th><th>Test Name</th><th>Author</th><th>Priority</th><th>Tags</th><th>File</th><th>Start Time</th><th>End Time</th><th>Duration</th><th>Status</th><th>Screenshot</th><th>Video</th><th>Trace</th></tr></thead>
        <tbody id="test-results">${rows || '<tr><td colspan="14">No tests were run.</td></tr>'}</tbody>
      </table>
    </div>
    <div class="empty-state" id="filter-empty">No tests match the selected filters.</div>
  </section>
  <section class="results-panel empty-state" data-panel="ai-data">🤖 No AI-generated test data captured in this run.</section>
  <section class="results-panel empty-state" data-panel="ai-verdict">⚖️ No AI verdicts available for this run.</section>
  <section class="results-panel empty-state" data-panel="flaky">${flaky ? `${flaky} test(s) passed after retry.` : 'No flaky retries detected in this run.'}</section>
  <section class="results-panel empty-state" data-panel="self-heal">🩹 No self-healing details available for this run.</section>
</main>
<footer>Built with 💗 by <strong>TTA Playwright Reporter</strong> | The Testing Academy</footer>
<script>
  const tabs = document.querySelectorAll('.tab');
  const filters = document.getElementById('results-filters');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(item => item.classList.toggle('active', item === tab));
    const activePanel = tab.dataset.tab;
    document.querySelectorAll('[data-panel]').forEach(panel => {
      panel.style.display = panel.dataset.panel === activePanel ? 'block' : 'none';
    });
    filters.style.display = activePanel === 'results' ? 'flex' : 'none';
  }));
  function applyFilters() {
    const groups = Array.from(document.querySelectorAll('.group-filter:checked')).map(item => item.value);
    const statuses = Array.from(document.querySelectorAll('.status-filter:checked')).map(item => item.value);
    let visible = 0;
    document.querySelectorAll('.test-row').forEach(row => {
      const groupMatch = groups.includes('all') || groups.some(group => (row.dataset.groups || '').split(',').includes(group));
      const statusMatch = statuses.includes('all') || statuses.includes(row.dataset.status);
      row.style.display = groupMatch && statusMatch ? '' : 'none';
      if (groupMatch && statusMatch) visible++;
    });
    document.getElementById('filter-empty').style.display = visible === 0 ? 'block' : 'none';
  }
  document.querySelectorAll('.group-filter').forEach(input => input.addEventListener('change', () => {
    const inputs = Array.from(document.querySelectorAll('.group-filter'));
    if (input.value === 'all' && input.checked) inputs.filter(item => item !== input).forEach(item => item.checked = false);
    else if (input.value !== 'all' && input.checked) inputs.find(item => item.value === 'all').checked = false;
    if (!inputs.some(item => item.checked)) inputs.find(item => item.value === 'all').checked = true;
    applyFilters();
  }));
  document.querySelectorAll('.status-filter').forEach(input => input.addEventListener('change', () => {
    const inputs = Array.from(document.querySelectorAll('.status-filter'));
    if (input.value === 'all' && input.checked) inputs.filter(item => item !== input).forEach(item => item.checked = false);
    else if (input.value !== 'all' && input.checked) inputs.find(item => item.value === 'all').checked = false;
    if (!inputs.some(item => item.checked)) inputs.find(item => item.value === 'all').checked = true;
    applyFilters();
  }));
</script>
</body></html>`;
  }

  private renderIndex(reportFilename: string): string {
    const safeFilename = this.escapeHtml(reportFilename);
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${safeFilename}"><title>Latest Playwright Report</title></head><body><p><a href="${safeFilename}">Open the latest Playwright report</a></p></body></html>`;
  }
}

export default CustomReporter;
