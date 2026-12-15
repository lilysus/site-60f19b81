// The site's visual system: deep-pine field, warm paper type, honey for the
// dose that is done and the cell that is next. PageRenderer links this in
// every page's <head>; the platform ships no stylesheet of its own.
export const recipeStyles = String.raw`
:root{
  --bg:#14332e; --bg-deep:#0f2a25; --surface:#1e473f; --surface-2:#26544a; --surface-3:#2f6457;
  --field:#12302a; --paper:#f1ede2; --muted:#a9c6ba; --accent:#f2b33d; --accent-ink:#231a06;
  --secondary:#8fbfa8; --line:rgba(241,237,226,.16); --danger:#f4b6a5; --ok:#9fd8b4;
  --radius-card:18px; --radius-box:14px; --radius-control:10px;
  --serif:"Noto Serif SC","Songti SC","STSong","SimSun",Georgia,serif;
  --sans:"Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  --step-1:13.5px; --step-2:17px; --step-3:20px; --step-4:30px; --step-5:clamp(30px,3.2vw,42px);
  --space-1:6px; --space-2:10px; --space-3:14px; --space-4:20px; --space-5:28px; --space-6:40px; --space-7:56px; --space-8:80px; --space-section:clamp(32px,4.5vw,56px);
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--paper);font-family:var(--sans);font-size:var(--step-2);line-height:1.75;-webkit-font-smoothing:antialiased;overflow-x:hidden}
h1,h2,h3,h4{font-family:var(--serif);font-weight:600;line-height:1.25;margin:0;text-wrap:balance}
p{margin:0;text-wrap:pretty}
p,li,figcaption{text-wrap:pretty}
a{color:inherit}
img{max-width:100%;height:auto;display:block}
button{font:inherit;color:inherit}
table{border-collapse:collapse;width:100%}
svg{flex:none}
.wrap{width:100%;max-width:1200px;margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
.wrap-narrow{width:100%;max-width:860px;margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
main{display:block}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px;border-radius:4px}

/* skip link */
.skip{position:absolute;left:12px;top:-60px;z-index:60;background:var(--accent);color:var(--accent-ink);padding:10px 16px;border-radius:8px;font-weight:600;text-decoration:none;transition:top .15s ease}
.skip:focus{top:12px}

/* chrome */
.site-head{background:var(--bg-deep);position:relative;z-index:30}
.head-inner{display:flex;align-items:center;gap:clamp(12px,2.4vw,28px);min-height:70px;padding-block:10px}
.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;font-family:var(--serif);font-size:19px;font-weight:600;letter-spacing:.01em;color:var(--paper)}
.brand-logo{width:32px;height:32px;border-radius:9px;background:var(--paper);padding:3px}
.head-nav{display:flex;align-items:center;gap:4px;margin-inline-start:auto}
.head-nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:999px;text-decoration:none;color:var(--paper);font-size:15px}
.head-nav a:hover{background:var(--surface)}
.head-nav a[aria-current="page"]{background:var(--surface);color:var(--accent)}
.head-actions{display:flex;align-items:center;gap:10px}
.head-signin{font-size:15px;color:var(--paper);min-height:44px;display:inline-flex;align-items:center;padding:0 8px;text-decoration:underline;text-decoration-color:var(--secondary);text-underline-offset:4px}
.head-signin:hover{color:var(--accent)}
.menu-btn{display:none;min-height:44px;min-width:44px;align-items:center;justify-content:center;gap:6px;background:var(--surface);border:0;border-radius:10px;padding:0 12px;font-size:15px}
.menu-btn:hover{background:var(--surface-2)}
.menu-btn .bars{display:inline-block;width:16px;height:2px;background:var(--paper);position:relative}
.menu-btn .bars::before,.menu-btn .bars::after{content:"";position:absolute;left:0;width:16px;height:2px;background:var(--paper)}
.menu-btn .bars::before{top:-5px}.menu-btn .bars::after{top:5px}
.mobile-panel{display:none}
@media (max-width:760px){
  .head-nav{display:none}
  .head-signin{display:none}
  .menu-btn{display:inline-flex}
  .head-actions{margin-inline-start:auto}
  .mobile-panel.open{display:block;background:var(--bg-deep);padding:8px 0 18px}
  .mobile-panel .wrap{display:grid;gap:2px}
  .mobile-panel a{display:flex;align-items:center;min-height:48px;padding:0 10px;border-radius:10px;text-decoration:none;font-size:16px}
  .mobile-panel a:hover,.mobile-panel a[aria-current="page"]{background:var(--surface);color:var(--accent)}
}

.site-foot{background:var(--bg-deep);padding-block:var(--space-7) var(--space-5);margin-top:0}
.foot-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,.7fr) minmax(0,.7fr);gap:var(--space-6) var(--space-5)}
.foot-brand{display:grid;gap:var(--space-3);align-content:start;max-width:46ch}
.foot-brand .brand{font-size:18px}
.foot-col h2{font-family:var(--sans);font-size:var(--step-1);font-weight:600;color:var(--muted);margin-bottom:var(--space-2);letter-spacing:0}
.foot-col ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.foot-col a{display:inline-flex;align-items:center;min-height:40px;text-decoration:none;color:var(--paper);font-size:15px}
.foot-col a:hover{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
.foot-note{border-top:0;margin-top:var(--space-6);padding-top:var(--space-4);color:var(--muted);font-size:var(--step-1);line-height:1.65;max-width:84ch}
.foot-small{display:flex;flex-wrap:wrap;gap:6px 20px;align-items:center;margin-top:var(--space-3);color:var(--muted);font-size:var(--step-1)}
.foot-small a{color:var(--paper);text-decoration:underline;text-underline-offset:3px}

/* buttons and quiet links */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:12px;border:0;text-decoration:none;font-size:16px;font-weight:600;cursor:pointer;transition:background-color .15s ease,color .15s ease,transform .1s ease}
.btn:active{transform:translateY(1px)}
.btn-primary{background:var(--accent);color:var(--accent-ink)}
.btn-primary:hover{background:#ffc957}
.btn-primary[aria-disabled="true"], .btn-primary[data-ready="false"]{background:rgba(242,179,61,.34);color:#f7ecd2;cursor:pointer}
.btn-primary[aria-disabled="true"], .btn-primary[data-ready="false"]:hover{background:rgba(242,179,61,.44)}
.btn-secondary{background:transparent;color:var(--paper);border:1.5px solid var(--secondary)}
.btn-secondary:hover{background:var(--surface-2)}
.btn-block{width:100%}
.btn-sm{min-height:40px;padding:0 16px;font-size:15px;border-radius:10px}
.qlink{display:inline-flex;align-items:center;min-height:32px;padding:2px 0;background:none;border:0;color:var(--secondary);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px;cursor:pointer;font-size:14px}
.qlink:hover{color:var(--accent)}

/* hero */
.hero{padding-block:clamp(18px,2.6vw,34px) clamp(28px,4vw,52px)}
.hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,680px);gap:clamp(24px,3vw,44px);align-items:start}
.hero-copy{display:grid;gap:var(--space-4);align-content:start;min-width:0}
.hero h1{font-size:var(--step-5);letter-spacing:-.005em}
.hero-lede{font-size:18px;line-height:1.75;color:var(--paper);max-width:34em}
.hero-media{margin:0;border-radius:var(--radius-card);overflow:hidden;background:var(--surface)}
.hero-media img{width:100%;aspect-ratio:16/9;object-fit:cover}
.hero-limit{display:flex;gap:8px;align-items:flex-start;color:var(--muted);font-size:var(--step-1);line-height:1.6}
.hero-limit strong{color:var(--paper);font-weight:600}
.hero-after{margin-top:var(--space-4);color:var(--muted);font-size:var(--step-1);line-height:1.7;max-width:62ch}

/* tool card */
.tool-card{background:var(--surface);border-radius:var(--radius-card);padding:clamp(16px,2.4vw,24px);display:grid;gap:var(--space-3);min-width:0;scroll-margin-top:16px}
.tool-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
.tool-head h2{font-size:var(--step-3)}
.tool-plan{font-size:12.5px;color:var(--accent);background:rgba(242,179,61,.14);border-radius:999px;padding:3px 10px;white-space:nowrap}
.tool-hint{font-size:14px;color:var(--muted);margin-top:-4px}
.med-form{display:grid;gap:12px}
.field{display:grid;gap:6px;min-width:0}
.field label{font-size:13.5px;color:var(--muted)}
.field input{width:100%;height:48px;padding:0 12px;border-radius:var(--radius-control);border:1.5px solid #6d9a8b;background:var(--field);color:var(--paper);font-size:16px;font-family:var(--sans);min-width:0}
.field input::placeholder{color:#86a99c;opacity:1}
.field input:hover{border-color:var(--secondary)}
.field input:focus{border-color:var(--accent);outline:2px solid rgba(242,179,61,.5);outline-offset:1px}
.field input:invalid{border-color:var(--danger)}
.row-2{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:10px}
.time-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.time-extra{grid-column:1/-1;display:grid;gap:10px}
.form-error{background:rgba(244,182,165,.16);color:#ffd9cd;border-radius:8px;padding:8px 12px;font-size:14px;line-height:1.5}
.reminder{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font-size:13.5px;color:var(--muted);line-height:1.55}
.reminder .qlink{font-size:13.5px}
.reminder-now{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:rgba(242,179,61,.16);border-left:4px solid var(--accent);border-radius:8px;padding:10px 12px;color:var(--paper);font-size:15px}
.reminder-now button{background:none;border:0;color:var(--accent);text-decoration:underline;min-height:32px;cursor:pointer;font-size:14px}

.tray{display:grid;gap:10px;border-top:1px solid var(--line);padding-top:14px;min-width:0}
.today{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13.5px;color:var(--muted)}
.today strong{color:var(--paper);font-weight:600;font-variant-numeric:tabular-nums}
.dose-grid{display:grid;gap:8px;min-width:0}
.dose{display:grid;grid-template-columns:58px minmax(0,1fr) auto;gap:10px;align-items:center;background:var(--surface-2);border-radius:10px;padding:9px 10px;min-width:0}
.dose-time{font-family:var(--serif);font-size:18px;font-variant-numeric:tabular-nums;color:var(--paper);letter-spacing:.01em}
.dose-body{min-width:0;display:grid;gap:1px}
.dose-name{font-size:15px;font-weight:600;line-height:1.35;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dose-amount{font-size:13px;color:var(--muted);overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.dose-actions{display:flex;gap:6px;align-items:center}
.chip{min-height:40px;padding:0 12px;border-radius:8px;border:1.5px solid #587f72;background:transparent;color:var(--paper);font-size:14px;cursor:pointer;white-space:nowrap}
.chip:hover{background:var(--surface-3);border-color:var(--secondary)}
.chip:active{background:#1a3b34}
.chip[data-taken]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}
.chip[data-skipped]{background:transparent;border-color:var(--muted);color:var(--muted)}
.dose[data-state="done"] .dose-time{color:var(--accent)}
.dose[data-state="skipped"] .dose-name{color:var(--muted);text-decoration:line-through;text-decoration-thickness:1px}
.dose-undo{background:none;border:0;color:var(--muted);text-decoration:underline;text-underline-offset:3px;font-size:13px;min-height:32px;padding:0 4px;cursor:pointer}
.dose-undo:hover{color:var(--paper)}
.empty{background:var(--surface-2);border-radius:10px;padding:16px;display:grid;gap:6px}
.empty h3{font-family:var(--sans);font-size:15px;font-weight:600}
.empty p{font-size:13.5px;color:var(--muted);line-height:1.6}
.tray-foot{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding-top:12px}
.tray-actions{display:flex;flex-wrap:wrap;gap:4px 18px}
/* The free tier's 6-medicine limit: the upgrade card sits beside the message. */
.tool-upgrade{display:grid;gap:4px;margin:0;padding:10px 12px;border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:var(--radius-box);background:var(--bg-deep);min-width:0}
.tool-upgrade-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px}
.tool-upgrade-title{margin:0;font-family:var(--sans);font-size:15px;font-weight:600;color:var(--paper)}
.tool-upgrade-price{display:flex;align-items:baseline;gap:4px;margin:0}
.tool-upgrade-big{font-family:var(--serif);font-size:24px;font-weight:600;line-height:1.1;color:var(--paper);font-variant-numeric:tabular-nums}
.tool-upgrade-unit{font-size:13px;color:var(--muted)}
.tool-upgrade-strike{margin-left:4px;font-size:13px;color:var(--muted);text-decoration:line-through}
.tool-upgrade-sub,.tool-upgrade-note{margin:0;font-size:13px;line-height:1.5;color:var(--muted)}
.tool-upgrade .tool-upgrade-link{justify-self:start;display:inline-block;min-height:24px;padding-block:3px;color:var(--accent);font-family:var(--sans);font-size:13px;font-weight:600;text-decoration:underline;text-underline-offset:3px}
@media (min-width:701px){.tool-upgrade .tool-upgrade-link{margin-left:auto}}
.tool-upgrade .tool-upgrade-link:hover,.tool-upgrade .tool-upgrade-link:focus-visible{color:var(--paper)}
.tool-paths{margin:12px 0 0;font-size:13px;line-height:1.6;color:var(--muted)}

/* sections */
.section{padding-block:var(--space-7)}
.section-tone{background:var(--bg-deep)}
.section-head{display:grid;gap:var(--space-2);margin-bottom:var(--space-5);max-width:44em}
.section-head h2{font-size:var(--step-4)}
.section-head p{color:var(--muted);max-width:40em}
.prose{max-width:44em;color:var(--paper)}
.prose p+p{margin-top:var(--space-3)}
.prose a{color:var(--secondary);text-decoration:underline;text-underline-offset:3px}
.prose a:hover{color:var(--accent)}
.steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-4);list-style:none;margin:0;padding:0}
.step{background:var(--surface);border-radius:var(--radius-box);padding:var(--space-4)}
.step-num{font-family:var(--serif);font-size:var(--step-4);color:var(--accent);line-height:1}
.step h3{font-size:var(--step-2);margin-top:8px}
.step p{color:var(--muted);font-size:15px;margin-top:6px}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-3)}
.card{background:var(--surface);border-radius:var(--radius-box);padding:var(--space-4)}
.card h3{font-size:var(--step-2);margin-bottom:6px}
.card p{color:var(--muted);font-size:15px;line-height:1.7}
.card a{color:var(--secondary)}
.list-plain{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-3)}
.list-plain li{padding-left:0}
.list-plain h3{font-family:var(--sans);font-size:16px;font-weight:600}
.list-plain p{color:var(--muted);font-size:15px;margin-top:2px;line-height:1.7}
.figure{margin:var(--space-5) 0 0;border-radius:var(--radius-card);overflow:hidden;background:var(--surface)}
.figure img{width:100%;object-fit:cover;max-height:420px}
.figure figcaption{font-size:13.5px;color:var(--muted);padding:10px 14px;background:var(--surface)}

/* tables */
.tablewrap{background:var(--surface);border-radius:var(--radius-box);padding:4px 16px 12px;overflow-x:auto;margin-top:var(--space-4)}
.table{width:100%;border-collapse:collapse;font-size:15px}
.table caption{text-align:left;font-size:13.5px;color:var(--muted);padding:10px 0 6px}
.table th{text-align:left;font-size:13.5px;font-weight:600;color:var(--muted);padding:12px 14px 8px 0;border-bottom:1px solid var(--line);white-space:nowrap}
.table td{padding:12px 14px 12px 0;border-bottom:1px solid var(--line);vertical-align:top;line-height:1.6}
.table tr:last-child td{border-bottom:0}
.table td:first-child{color:var(--paper);font-weight:600}
.table .cell-note{display:block;color:var(--muted);font-size:13px;font-weight:400;margin-top:2px}
.table a{color:var(--secondary)}
.checked-note{font-size:13px;color:var(--muted);margin-top:8px}

/* faq */
.faq{display:grid;gap:2px;margin-top:var(--space-4);max-width:52em}
.faq details{background:var(--surface);border-radius:10px;padding:0 16px}
.faq details+details{margin-top:6px}
.faq summary{cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;font-weight:600;font-size:16px}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";font-family:var(--serif);font-size:22px;color:var(--accent);line-height:1}
.faq details[open] summary::after{content:"–"}
.faq p{padding:0 0 16px;color:var(--muted);font-size:15px;line-height:1.75}

/* final cta */
.final{padding-block:var(--space-7)}
.final-box{background:var(--surface);border-radius:var(--radius-card);padding:clamp(22px,3vw,40px);display:flex;flex-wrap:wrap;gap:20px 32px;align-items:center;justify-content:space-between}
.final-box h2{font-size:var(--step-4);max-width:16em}
.final-box p{color:var(--muted);margin-top:8px;max-width:34em}

/* pricing */
.page-head{padding-block:clamp(26px,3.4vw,48px) var(--space-5)}
.page-head h1{font-size:var(--step-5);max-width:20em}
.page-head p{color:var(--muted);font-size:18px;margin-top:var(--space-3);max-width:40em}
.page-head .cta-row{margin-top:var(--space-4)}
.cta-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.billing-line{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-bottom:var(--space-4)}
.seg{display:inline-flex;background:var(--field);border-radius:999px;padding:4px;gap:4px}
.seg button{min-height:40px;padding:0 18px;border:0;border-radius:999px;background:transparent;color:var(--paper);cursor:pointer;font-size:15px}
.seg button:hover{background:var(--surface-2)}
.seg button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);font-weight:600}
.billing-note{font-size:13.5px;color:var(--muted)}
.plans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-4);align-items:stretch}
.plan[hidden]{display:none}
.plan{background:var(--surface);border-radius:var(--radius-card);padding:clamp(20px,2.6vw,30px);display:flex;flex-direction:column;gap:var(--space-3);min-width:0}
.plan-pro{background:var(--surface-2)}
.plan-top{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}
.plan h2{font-size:var(--step-3)}
.plan-tag{font-size:12.5px;color:var(--accent);background:rgba(242,179,61,.16);border-radius:999px;padding:3px 10px}
.plan-price{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap}
.price{font-family:var(--serif);font-size:clamp(38px,4vw,50px);line-height:1;font-variant-numeric:tabular-nums}
.price-unit{font-family:var(--sans);font-size:15px;color:var(--muted);padding-bottom:6px}
.price-strike{font-size:19px;color:var(--muted);text-decoration:line-through;padding-bottom:8px}
.price-after{font-size:14px;color:var(--muted);margin-top:-6px}
.plan ul{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:15px}
.plan li{padding-left:22px;position:relative;color:var(--paper)}
.plan li::before{content:"";position:absolute;left:2px;top:.55em;width:8px;height:8px;border-radius:2px;background:var(--secondary)}
.plan .btn{margin-top:auto}
.plan-fine{font-size:13px;color:var(--muted);line-height:1.6}

/* contact */
.contact-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:clamp(24px,3vw,40px);align-items:start}
.form-card{background:var(--surface);border-radius:var(--radius-card);padding:clamp(18px,2.6vw,28px);display:grid;gap:14px}
.form-card .field input,.form-card .field textarea{width:100%;border-radius:var(--radius-control);border:1.5px solid #6d9a8b;background:var(--field);color:var(--paper);font-size:16px;font-family:var(--sans);padding:12px}
.form-card textarea{min-height:160px;resize:vertical;line-height:1.6}
.form-card .field input{height:48px}
.form-card .field input:focus,.form-card .field textarea:focus{border-color:var(--accent);outline:2px solid rgba(242,179,61,.5);outline-offset:1px}
.form-card .field input::placeholder,.form-card .field textarea::placeholder{color:#86a99c;opacity:1}
.form-status{font-size:14px;line-height:1.6;min-height:22px;color:var(--muted)}
.form-status[data-state="ok"]{color:var(--ok)}
.form-status[data-state="error"]{color:var(--danger)}
.aside-card{background:var(--surface);border-radius:var(--radius-card);padding:var(--space-4);display:grid;gap:8px}
.aside-card h2{font-size:var(--step-3)}
.aside-card p{color:var(--muted);font-size:14.5px;line-height:1.7}
.aside-card a{color:var(--secondary)}

/* documents */
.doc{padding-block:clamp(26px,3.4vw,44px) var(--space-7)}
.doc-head h1{font-size:var(--step-5);max-width:22em}
.doc-head p{color:var(--muted);margin-top:var(--space-3);max-width:44em}
.doc-meta{font-size:13.5px;color:var(--muted);margin-top:12px}
.doc-layout{display:grid;grid-template-columns:230px minmax(0,760px);gap:clamp(24px,4vw,56px);align-items:start;margin-top:var(--space-6)}
.doc-index{position:sticky;top:16px;display:grid;gap:2px}
.doc-index h2{font-family:var(--sans);font-size:13.5px;color:var(--muted);font-weight:600;margin-bottom:6px}
.doc-index a{display:block;padding:7px 10px;border-radius:8px;text-decoration:none;font-size:14px;color:var(--paper);line-height:1.4}
.doc-index a:hover{background:var(--surface)}
.doc-body{min-width:0;display:grid;gap:0}
.doc-body section{scroll-margin-top:20px}
.doc-body h2{font-size:var(--step-4);margin-bottom:var(--space-3)}
.doc-body p{color:var(--paper);line-height:1.8}
.doc-body p+p{margin-top:var(--space-3)}
.doc-body a{color:var(--secondary);text-decoration:underline;text-underline-offset:3px}
.doc-body ul{margin:var(--space-3) 0 0;padding-left:1.2em;display:grid;gap:8px;color:var(--paper)}
.doc-body table{font-size:15px}

/* print summary (hidden on screen) */
.print-report{display:none}
@media print{
  body{background:#fff;color:#111}
  .site-head,.site-foot,.tool-card,.skip,.hero-media,.doc-index{display:none!important}
  .print-report{display:block;padding:0}
  .print-report h1{font-size:20px;color:#111}
  .print-report table{width:100%;font-size:13px;color:#111;margin-top:12px}
  .print-report th,.print-report td{border-bottom:1px solid #ccc;padding:8px;text-align:left}
}

/* responsive */
@media (max-width:1040px){
  .hero-grid{grid-template-columns:minmax(0,1fr) minmax(0,440px)}
}
@media (max-width:900px){
  .hero-grid{grid-template-columns:1fr}
  .hero-copy{order:1}.tool-card{order:2}.hero-media{order:3}.hero-after{order:4}
  .hero-media img{aspect-ratio:16/9}
  .foot-grid{grid-template-columns:1fr 1fr;gap:var(--space-5)}
  .foot-brand{grid-column:1/-1}
  .plans{grid-template-columns:1fr}
  .contact-grid{grid-template-columns:1fr}
  .steps{grid-template-columns:1fr}
  .cards{grid-template-columns:1fr}
  .doc-layout{grid-template-columns:1fr}
  .doc-index{display:none}
}
@media (max-width:560px){
  body{font-size:16px}
  .hero h1{font-size:clamp(26px,7.4vw,34px)}
  .row-2,.time-row{grid-template-columns:1fr}
  .dose{grid-template-columns:52px minmax(0,1fr);grid-template-areas:"time body" "actions actions";row-gap:8px}
  .dose-time{grid-area:time}
  .dose-body{grid-area:body}
  .dose-actions{grid-area:actions;justify-content:flex-start}
  .chip{min-height:44px}
  .tablewrap{overflow:visible;padding:0;background:transparent}
  .table thead{display:none}
  .table,.table tbody,.table tr,.table td{display:block;width:100%}
  .table tr{background:var(--surface);border-radius:10px;padding:10px 14px;margin-bottom:8px}
  .table td{border:0;padding:4px 0}
  .table td::before{content:attr(data-label);display:block;font-size:12.5px;color:var(--muted);font-weight:600}
  .table td:first-child::before{content:none}
  .foot-grid{grid-template-columns:1fr}
  .final-box{flex-direction:column;align-items:flex-start}
  .final-box .btn{width:100%}
}

/* phone: the form fields pair up so the start button stays on the first screen */
@media (max-width:640px){
  .med-form .row-2,.med-form .time-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:10px}
  .hero-grid{row-gap:10px}
  .hero-grid .hero-copy{gap:10px}
}

@media (prefers-reduced-motion:reduce){
  *{animation-duration:.001ms!important;transition-duration:.001ms!important}
}

/* ---------- Header and footer, matching SiteChrome ---------- */
.head-inner{display:flex;align-items:center;gap:20px;min-height:68px}
.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:var(--text);min-height:44px}
.brand-logo{width:28px;height:28px;display:block}
.brand-name{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:19px;font-weight:600}
.head-nav{display:flex;align-items:center;gap:4px;margin-left:8px}
.head-nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border-radius:10px;color:#cfe0d6;text-decoration:none;font-size:16px}
.head-nav a:hover{color:#f1ede2;background:#1e473f}
.head-nav a[aria-current="page"]{color:#f2b33d}
.head-actions{display:flex;align-items:center;gap:8px;margin-left:auto}
.head-signin{min-height:44px;display:inline-flex;align-items:center;padding:0 8px}
.btn-head{min-height:40px;padding:0 16px;font-size:15px}
.menu-btn{display:none;align-items:center;gap:6px;min-height:44px;min-width:44px;padding:0 12px;border-radius:10px;border:1px solid rgba(241,237,226,.28);background:transparent;color:#f1ede2;font:inherit;font-size:15px;cursor:pointer}
.menu-btn:hover{background:#1e473f}
.menu-btn:focus-visible{outline:2px solid #f2b33d;outline-offset:2px}
.menu-glyph{font-size:17px;line-height:1}
.phone-panel{display:none;background:#0f2a26;border-top:1px solid rgba(241,237,226,.14)}
.phone-panel[hidden]{display:none}
.phone-panel .phone-nav{display:grid;gap:2px;padding-block:8px 14px}
.phone-panel .phone-nav a{display:flex;align-items:center;min-height:48px;padding:0 10px;border-radius:10px;color:#f1ede2;text-decoration:none;font-size:16px}
.phone-panel .phone-nav a:hover{background:#1e473f}
.phone-panel .phone-nav a[aria-current="page"]{color:#f2b33d}
.foot-group ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.foot-group a{display:inline-flex;align-items:center;min-height:40px;color:#cfe0d6;text-decoration:none;font-size:16px}
.foot-group a:hover{color:#f1ede2;text-decoration:underline}
.foot-title{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:16px;font-weight:600;color:#f1ede2;margin:0 0 8px}
@media (max-width:820px){
  .head-nav{display:none}
  .head-signin{display:none}
  .menu-btn{display:inline-flex}
  .phone-panel:not([hidden]){display:block}
}

/* ---------- Page compositions ---------- */
main{display:block}
.page-head{padding:clamp(24px,4vw,44px) 0 var(--space-section)}
.page-head h1{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:clamp(30px,4.2vw,46px);line-height:1.28;font-weight:700;color:#f1ede2;max-width:22em;text-wrap:balance;margin:0}
.page-head .lead{max-width:44em;margin:14px 0 0;color:#cfe0d6;font-size:18px;line-height:1.8;text-wrap:pretty}
.trust-line{margin:14px 0 0;color:#8fbfa8;font-size:15px;line-height:1.7}
.section{padding:var(--space-section) 0}
.section-head{max-width:44em}
.section h2{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:clamp(23px,2.6vw,30px);line-height:1.35;font-weight:600;color:#f1ede2;margin:0;text-wrap:balance}
.section .body{max-width:44em;margin:12px 0 0;color:#dfe8dc;font-size:17px;line-height:1.85;text-wrap:pretty}
.split{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(24px,4vw,52px);align-items:start;margin-top:24px}
.split-reverse .media{order:-1}
.media{margin:0}
.media img{width:100%;height:auto;display:block;border-radius:14px}
.media figcaption{margin-top:10px;border-left:3px solid #f2b33d;padding-left:12px;color:#a9c9b8;font-size:15px;line-height:1.7}
.hero-media{margin:22px 0 0}
.hero-media img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;display:block}
.hero-limit{margin:14px 0 0;color:#8fbfa8;font-size:15px;line-height:1.7}
.hero-after{grid-column:1/-1;margin:22px 0 0;max-width:64em;color:#a9c9b8;font-size:15px;line-height:1.8;text-wrap:pretty}
.tool-heading{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:20px;font-weight:600;color:#f1ede2;margin:0 0 10px}
.facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 40px;margin-top:24px;max-width:64em}
.facts h3{font-size:17px;font-weight:600;margin:0 0 6px;color:#f1ede2}
.facts p{margin:0;color:#cfe0d6;font-size:16px;line-height:1.8}
.fact-list{display:grid;gap:18px;margin-top:20px;max-width:44em}
.fact-list h3{font-size:17px;font-weight:600;margin:0 0 4px;color:#f1ede2}
.fact-list p{margin:0;color:#cfe0d6;font-size:16px;line-height:1.8}
.inline-link{color:#f2b33d;text-decoration:underline;text-underline-offset:3px}
.inline-link:hover{color:#ffd27a}
.qlink{color:#dfe8dc;text-decoration:underline;text-underline-offset:3px;display:inline-flex;align-items:center;min-height:24px}
.qlink:hover{color:#f2b33d}
.table-block{margin:26px 0 0}
.table-wrap{overflow-x:auto;border-radius:14px;background:#1e473f;padding:4px 2px}
.table-wrap table{width:100%;border-collapse:collapse;font-size:16px;color:#e8e3d5}
.table-wrap caption{text-align:left;padding:14px 16px 6px;color:#f1ede2;font-weight:600;font-size:16px}
.table-wrap th,.table-wrap td{text-align:left;vertical-align:top;padding:13px 16px;border-bottom:1px solid rgba(241,237,226,.14);line-height:1.65}
.table-wrap thead th{color:#a9c9b8;font-weight:600;font-size:15px}
.table-wrap tbody th{font-weight:600;color:#f1ede2}
.table-wrap tbody tr:last-child th,.table-wrap tbody tr:last-child td{border-bottom:0}
.checked-note{display:flex;flex-wrap:wrap;gap:8px 20px;margin:10px 0 0;color:#8fbfa8;font-size:14px;line-height:1.6}
.final{margin:clamp(36px,5vw,64px) 0;background:#1e473f;border-radius:18px;padding:clamp(24px,4vw,40px)}
.final h2{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:clamp(23px,2.6vw,30px);line-height:1.35;font-weight:600;color:#f1ede2;margin:0;text-wrap:balance}
.final p{max-width:42em;margin:12px 0 0;color:#dfe8dc;font-size:17px;line-height:1.8}
.final .btn{margin-top:22px}
.related-line{margin:18px 0 0;color:#dfe8dc;font-size:15px;line-height:1.7}
.faq{display:grid;margin-top:20px;max-width:56em}
.faq-item{border-bottom:1px solid rgba(241,237,226,.16);padding:6px 0}
.faq-item summary{cursor:pointer;font-size:17px;font-weight:600;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:14px;list-style:none;color:#f1ede2}
.faq-item summary::-webkit-details-marker{display:none}
.faq-item summary::after{content:"+";color:#f2b33d;font-size:22px;line-height:1;flex:none}
.faq-item[open] summary::after{content:"–"}
.faq-item summary:focus-visible{outline:2px solid #f2b33d;outline-offset:2px;border-radius:6px}
.faq-answer{margin:4px 0 12px;color:#cfe0d6;font-size:16px;line-height:1.85;max-width:44em}
.faq-answer p{margin:0 0 8px}
.plan-notes{display:grid;gap:10px;margin:22px 0 0;max-width:52em}
.plan-notes p{margin:0;color:#cfe0d6;font-size:16px;line-height:1.8}
.plan-notes strong{color:#f1ede2}

/* pricing */
.seg{display:inline-flex;gap:4px;padding:4px;background:#0f2a26;border:1px solid rgba(241,237,226,.24);border-radius:999px}
.seg-btn{min-height:42px;padding:0 20px;border:0;border-radius:999px;background:transparent;color:#cfe0d6;font:inherit;font-size:15px;cursor:pointer}
.seg-btn:hover{color:#f1ede2;background:#1e473f}
.seg-btn:focus-visible{outline:2px solid #f1ede2;outline-offset:2px}
.seg-btn[aria-pressed="true"]{background:#f2b33d;color:#14332e;font-weight:600}
.billing-line{display:flex;flex-wrap:wrap;align-items:center;gap:16px;margin-top:24px}
.billing-note{margin:0;color:#8fbfa8;font-size:15px;line-height:1.7}
.plans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:24px}
.plan{background:#1e473f;border-radius:18px;padding:24px;display:flex;flex-direction:column;gap:14px}
.plan-featured{background:#245247}
.plan-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.plan h3{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:20px;font-weight:600;margin:0;color:#f1ede2}
.plan-badge{background:#f2b33d;color:#14332e;font-size:13px;font-weight:700;border-radius:999px;padding:4px 10px}
.plan-price{display:flex;align-items:baseline;flex-wrap:wrap;gap:8px;margin:0}
.price-big{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:42px;font-weight:700;line-height:1.05;color:#f1ede2;font-variant-numeric:tabular-nums}
.price-unit{font-size:16px;color:#a9c9b8}
.price-strike{font-size:17px;color:#8fbfa8;text-decoration:line-through}
.price-note{margin:0;color:#cfe0d6;font-size:15px;line-height:1.65}
.price-save{margin:0;color:#f2b33d;font-size:15px;font-weight:600}
.plan-desc{margin:0;color:#cfe0d6;font-size:16px;line-height:1.75}
.plan-list{list-style:none;margin:0;padding:0;display:grid;gap:9px;font-size:16px;line-height:1.6;color:#e8e3d5}
.plan-list li{position:relative;padding-left:18px}
.plan-list li::before{content:"";position:absolute;left:0;top:.62em;width:7px;height:7px;border-radius:2px;background:#f2b33d}
.plan .btn{margin-top:auto}
.plan-manage{margin:26px 0 0;color:#8fbfa8;font-size:15px;line-height:1.7}
.plan-manage a{color:#dfe8dc}
.plan-coming{margin:0;color:#f2b33d;font-size:15px;font-weight:600;letter-spacing:0}

/* contact */
.contact-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:24px;align-items:start;margin-top:26px}
.form-card{background:#1e473f;border-radius:18px;padding:clamp(20px,3vw,28px);display:grid;gap:16px}
.form-card h2{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:21px;font-weight:600;margin:0;color:#f1ede2}
.field{display:grid;gap:7px}
.field label{font-size:16px;font-weight:600;color:#f1ede2}
.field .optional{font-weight:400;color:#8fbfa8;font-size:14px}
.field input,.field select,.field textarea{width:100%;box-sizing:border-box;background:#14332e;border:1px solid rgba(241,237,226,.32);border-radius:10px;color:#f1ede2;padding:12px 14px;font:inherit;font-size:16px;min-height:46px}
.field textarea{min-height:150px;resize:vertical;line-height:1.7}
.field select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,#cfe0d6 50%),linear-gradient(135deg,#cfe0d6 50%,transparent 50%);background-position:calc(100% - 20px) 20px,calc(100% - 15px) 20px;background-size:5px 5px;background-repeat:no-repeat;padding-right:40px}
.field input:focus-visible,.field select:focus-visible,.field textarea:focus-visible{outline:2px solid #f2b33d;outline-offset:1px}
.field input::placeholder,.field textarea::placeholder{color:#8fa9a0}
.status{margin:0;min-height:1.5em;font-size:15px;line-height:1.6;color:#cfe0d6}
.status[data-state="done"]{color:#f2b33d}
.status[data-state="error"]{color:#ffcf9e}
.aside-card{background:#1e473f;border-radius:18px;padding:clamp(20px,3vw,24px)}
.aside-card h2{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:19px;font-weight:600;margin:0 0 10px;color:#f1ede2}
.aside-card p{margin:0 0 10px;color:#cfe0d6;font-size:16px;line-height:1.75}
.aside-card .media{margin-top:16px}
.steps{list-style:none;counter-reset:step;margin:18px 0 0;padding:0;display:grid;gap:16px;max-width:48em}
.steps li{counter-increment:step;position:relative;padding-left:42px;color:#cfe0d6;font-size:16px;line-height:1.8}
.steps li::before{content:counter(step);position:absolute;left:0;top:0;width:28px;height:28px;border-radius:50%;background:#f2b33d;color:#14332e;font-weight:700;font-size:15px;display:flex;align-items:center;justify-content:center}
.steps strong{display:block;color:#f1ede2;font-size:17px;margin-bottom:2px}

/* legal documents */
.doc-layout{display:grid;grid-template-columns:255px minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:start;margin-top:28px}
.doc-index{position:sticky;top:88px;display:grid;gap:2px;font-size:15px}
.doc-index h2{font-size:14px;font-weight:600;color:#8fbfa8;margin:0 0 8px}
.doc-index a{display:flex;align-items:center;min-height:38px;padding:6px 10px;border-radius:8px;color:#cfe0d6;text-decoration:none;line-height:1.5}
.doc-index a:hover{background:#1e473f;color:#f1ede2}
.doc-body{max-width:44em}
.doc-body section{margin:0;padding:var(--space-section) 0}
.doc-body h2{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:var(--step-4);font-weight:600;line-height:1.4;margin:0 0 10px;color:#f1ede2;text-wrap:balance}
.doc-body p{margin:0 0 12px;color:#dfe8dc;font-size:17px;line-height:1.85;text-wrap:pretty}
.doc-body h3{font-size:17px;font-weight:600;margin:18px 0 6px;color:#f1ede2}
.doc-body ul,.doc-body ol{margin:0 0 12px;padding-left:1.35em;display:grid;gap:8px;color:#dfe8dc;font-size:17px;line-height:1.8}
.doc-foot{margin-top:clamp(28px,4vw,44px);padding-top:6px}
.doc-foot a{display:inline-flex;align-items:center;min-height:44px;color:#f2b33d;text-decoration:underline;text-underline-offset:3px;font-size:17px}
@media (max-width:980px){
  .plans{grid-template-columns:1fr;max-width:560px}
  .contact-grid,.doc-layout{grid-template-columns:1fr}
  .doc-index{position:static;display:flex;flex-wrap:wrap;gap:4px}
  .doc-index h2{width:100%}
  .split{grid-template-columns:1fr}
  .split-reverse .media{order:0}
}
@media (max-width:640px){
  .facts{grid-template-columns:1fr}
  .page-head .lead{font-size:17px}
  .price-big{font-size:38px}
  .form-card{padding:18px}
  .table-wrap{background:transparent;padding:0}
  .table-wrap table,.table-wrap thead,.table-wrap tbody,.table-wrap tr,.table-wrap th,.table-wrap td{display:block}
  .table-wrap thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .table-wrap tbody tr{background:#1e473f;border-radius:14px;padding:12px 14px;margin-bottom:12px}
  .table-wrap tbody th,.table-wrap tbody td{border:0;padding:3px 0}
  .table-wrap tbody th{font-size:17px;margin-bottom:4px}
  .table-wrap tbody td::before{content:attr(data-label) "：";display:block;color:#8fbfa8;font-size:14px}
  .table-wrap caption{padding:0 0 10px}
}

/* ---- corrections: one reading measure, one field edge, phone-safe rows ---- */
:root{--measure:760px;--field-edge:#7fb3a0}
.field input,.field select,.field textarea,.form-card input,.form-card select,.form-card textarea,.doc-search input{border:1.5px solid var(--field-edge)}
.tool-plan{white-space:normal;display:block}
.hero-grid,.split,.contact-grid,.plan-grid,.tool-card,.hero-copy,.hero-tool,.med-form,.row-2,.time-row,.field{min-width:0}
.hero-limit{line-height:1.7;max-width:34em}
.section-intro{margin-top:0}
.section-head .body,.section>.body,.section .body,.doc-head p,.doc-body p,.doc-body ul,.doc-body ol,.items,.steps,.fact-list{max-width:min(100%,var(--measure))}
.lead,.page-head .lead{max-width:min(100%,880px);text-wrap:balance}
.final-band{background:#1a3f38;padding-block:clamp(32px,5vw,60px);margin-top:clamp(36px,5vw,64px)}
.final-band h2,.final-band p{max-width:min(100%,var(--measure))}
.final{padding-block:0;padding-inline:0;background:transparent;margin:0;border:0}
.final .final-cta{margin-top:14px}
@media (max-width:900px){
  .hero-grid{grid-template-columns:minmax(0,1fr)}
  .row-2,.time-row{grid-template-columns:minmax(0,1fr)}
}

/* ---- hero: copy and picture left, the tool right; on a phone the tool
   comes before the picture so the first screen shows it ---- */
.hero-grid{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,680px);
  column-gap:clamp(20px,3.2vw,44px);
  row-gap:clamp(14px,2.2vw,26px);
  align-items:start;
}
.hero-grid .hero-copy{display:flex;flex-direction:column;gap:var(--space-3);min-width:0}
.hero-grid .hero-tool{display:grid;gap:12px;min-width:0;align-content:start}
.hero-grid .hero-media{margin:6px 0 0}
.hero-grid .hero-media img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:var(--radius-card)}
.section-intro .hero-limit{margin-top:12px}
/* the intro reads on one measure at the container edge, with the free/paid
   note beside it, so the block shares the page edge and leaves no empty half */
.intro-grid{display:grid;grid-template-columns:minmax(0,var(--measure)) minmax(0,1fr);gap:clamp(24px,3.4vw,56px);align-items:start}
.intro-side{display:grid;gap:10px;align-content:start;justify-items:start;padding:clamp(18px,2.2vw,26px);background:#1a3f38;border-radius:var(--radius-card)}
.intro-side p{margin:0;max-width:34ch;color:#dfe8dc;font-size:16px;line-height:1.7}
/* a quick-reference table the eye can land on, beside the method prose */
.side-table{width:100%;margin:2px 0 0;border-collapse:collapse;font-size:15px;line-height:1.65;text-align:left}
.side-table th,.side-table td{padding:9px 2px;border-top:1px solid rgba(241,237,226,.16);vertical-align:top}
.side-table tbody tr:first-child th,.side-table tbody tr:first-child td{border-top:0}
.side-table th{color:#8fbfa8;font-weight:600;white-space:nowrap;padding-right:12px}
.side-table td{color:#dfe8dc}
.side-table caption{caption-side:top;text-align:left;color:#f1ede2;font-weight:600;font-size:16px;padding:0 0 4px}
.updated-line{display:flex;flex-wrap:wrap;gap:4px;margin:14px 0 0;color:#a9c9b8;font-size:15px;line-height:1.6}
@media (max-width:980px){.intro-grid{grid-template-columns:minmax(0,1fr)}}
.tool-example-row{margin:6px 0 0}
.tool-example{min-height:44px;padding-block:2px}

.contact-article{display:block}
.contact-split--single{grid-template-columns:minmax(0,1fr)}

/* ---- controls read as controls in every state ---- */
.btn-primary[aria-disabled="true"], .btn-primary[data-ready="false"]{background:#7d6220;border-color:#7d6220;color:#f7f2e4}
.btn-primary[aria-disabled="true"], .btn-primary[data-ready="false"]:hover{background:#8a6d24;border-color:#8a6d24;color:#f7f2e4}

/* ---- contrast on the recommended plan's ground ---- */
.price-strike{color:#a9c9b8}

/* ---- separate with space, not drawn rules ---- */
.tray{border-top:0;padding-top:0;margin-top:6px}
.tray-foot{border-top:0;padding-top:0}
.faq-item{border-bottom:0;padding-block:12px}
.tool-card .empty{background:transparent;border-radius:0;padding:0;border:0}

/* ---- the topic select draws its own arrow, flat, not a gradient ---- */
.field select{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path d='M1 1l4 4 4-4' fill='none' stroke='%23cfe0d6' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/></svg>");background-repeat:no-repeat;background-position:right 16px center;background-size:10px 6px}
.field select{padding-right:42px}

/* ---- contact guidance: two columns, the same edge as the page ---- */
.contact-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:clamp(24px,3vw,40px);align-items:start}
.contact-lead{min-width:0}
.contact-lead h2{margin-bottom:8px}
.contact-cards{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:18px}
.contact-cards h3{font-size:16.5px;margin:0 0 4px;color:#f1ede2}
.contact-cards p{margin:0;color:#a9c6ba;font-size:15.5px;line-height:1.68}

/* ---- a phone: copy, then the tool, then the picture ---- */
@media (max-width:900px){
  .hero-grid{grid-template-columns:minmax(0,1fr);row-gap:var(--space-3)}
  .contact-split,.contact-split--single{grid-template-columns:minmax(0,1fr)}
  .hero-grid .hero-copy{gap:10px}
  .hero-grid .hero-media img{aspect-ratio:16/9}
}

/* turn 14: example row, field hint, contact card edge */
.tool-example-row{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin:0 0 12px}
.tool-example{font-size:15px}
.tool-example-credit{font-size:13.5px;color:inherit}
.field-hint{margin:2px 0 0;font-size:15px;color:inherit}
.btn-primary[data-ready="false"]:hover{background:#9a7a28;border-color:#9a7a28;color:#f7f2e4}
/* turn 15: one column line on the contact page; the tool owns the first screen */
@media (min-width:901px){.contact-grid,.contact-split{grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:clamp(24px,3vw,40px)}}
.section-head{margin:0 0 var(--space-3)}
.section-title{font-size:clamp(24px,2.6vw,30px);margin:0}
.form-shell{display:grid;gap:12px;min-width:0}
.form-shell .section-title{margin:0}
@media (max-width:700px){.hero-media{display:none}}
@media (min-width:1180px){
  .hero-grid{grid-template-columns:minmax(0,1fr) minmax(0,760px);gap:36px}
  .hero-copy h1{font-size:clamp(28px,2.4vw,36px);line-height:1.22}
  .hero-copy .lead{font-size:17px;line-height:1.65}
}
/* order on a phone: headline and lede, then the tool */
@media (max-width:900px){
  .hero-grid .hero-copy{order:1}
  .hero-grid .hero-tool{order:2}
}
/* one h1 size for the level, on every page */
.hero-copy h1,.hero h1,.page-head h1,.doc-head h1{font-size:var(--step-5)}
@media (max-width:560px){.hero-copy h1,.hero h1,.page-head h1,.doc-head h1{font-size:clamp(26px,7.4vw,34px)}}

.dose-name,.dose-amount{overflow-wrap:anywhere}

`;
export default recipeStyles;
