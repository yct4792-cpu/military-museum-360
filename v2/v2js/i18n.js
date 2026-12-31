/* V2 localisation: one dictionary for every interface string, and helpers.
   Content strings carry both languages as 'zh|en'. Both are always in the page and CSS shows the chosen
   language(s), so switching language never re-renders a page or resets the camera, quiz or reading place. */
(function () {
  'use strict';
  var MM = (window.MM = window.MM || {});
  var D = (MM.T = {
    app: '军事博物馆 360 V2|Military Museum 360 V2',
    tagline: '国际历史与工程博物馆|International history and engineering museum',
    skip: '跳到主要内容|Skip to main content',
    navMuseum: '博物馆|Museum', navExplore: '探索|Explore', navEncyclopedia: '百科|Encyclopedia', navTimeline: '时间线|Timeline', navMine: '我的博物馆|My Museum',
    lang: '语言|Language', settings: '设置|Settings', close: '关闭|Close', back: '返回|Back', next: '下一个|Next', prev: '上一个|Previous', open: '打开|Open',
    search: '搜索|Search', searchHint: '搜索名称、国家或关键词（中文或英文）|Search names, countries or keywords (Chinese or English)',
    searchAll: '搜索全部|Search all', searchHere: '只在本类别|This category only', clearFilters: '清除筛选|Clear filters', activeFilters: '当前筛选|Active filters',
    noResults: '没有找到。试试别的词，或清除筛选。|Nothing found. Try another word, or clear the filters.',
    all: '全部|All', category: '类别|Category', results: '个结果|results',
    loading: '正在载入…|Loading…', offline: '离线中：已下载的内容仍可使用|Offline: downloaded content still works', online: '已连接网络|Back online',
    updateReady: '有新版本可用|A new version is ready', reload: '重新载入|Reload',
    errNet: '载入失败：请检查网络后重试。|Could not load: check your connection and try again.', errTimeout: '等待太久，已停止。|This took too long and was stopped.',
    errMissing: '图片无法显示|Image unavailable', retry: '重试|Retry',
    webglOff: '这台设备现在无法显示 3D，已切换到 2D 平面导览。所有内容仍可阅读。|This device cannot show 3D right now, so the 2D floor-plan tour is shown. Everything can still be read.',
    webglLost: '3D 画面暂时中断，已切换到 2D。|The 3D view stopped, so the 2D view is shown.', try3d: '再试一次 3D|Try 3D again',
    modeWalk: '自由行走|Free walk', modeTour: '导览|Guided tour', modePlan: '平面图|Floor plan', resetPos: '回到入口|Reset position',
    walkHelpDesk: '键盘 W A S D 或方向键走动，拖动鼠标转视角，点击展品查看。按 Esc 退出鼠标锁定。|Use W A S D or the arrow keys to walk, drag the mouse to look, click an exhibit to open it. Press Esc to leave mouse lock.',
    walkHelpTouch: '左下角摇杆走动，右边滑动转视角，点地面走过去，点展品查看。|Use the joystick at bottom left to walk, swipe on the right to look, tap the floor to walk there, tap an exhibit to open it.',
    youAreHere: '你在这里|You are here', teleport: '前往|Go there', enterGallery: '进入展厅|Enter gallery',
    tourPlay: '播放|Play', tourPause: '暂停|Pause', tourSkip: '跳过|Skip', tourSpeed: '速度|Speed', tourEntrance: '回到入口|Back to entrance', hideUi: '隐藏界面|Hide interface', showUi: '显示界面|Show interface',
    cinema: '电影模式|Cinematic mode', portrait: '竖屏构图|Portrait framing', landscape: '横屏构图|Landscape framing',
    sensitivity: '视角灵敏度|Look sensitivity', graphics: '画质|Graphics', gAuto: '自动|Auto', gLow: '低|Low', gMed: '中|Medium', gHigh: '高|High', gUltra: '超高|Ultra',
    textSize: '文字大小|Text size', reducedMotion: '减少动态效果|Reduce motion', sound: '声音|Sound', volume: '音量|Volume', narration: '语音讲解|Narration', subtitles: '字幕|Subtitles', units: '单位|Units',
    level: '阅读程度|Reading level', lvlExplorer: '小探索家（6–9 岁）|Explorer (ages 6–9)', lvlStudent: '学生（10–15 岁）|Student (ages 10–15)', lvlEncyclopedia: '百科（大人与进阶）|Encyclopedia (adults and advanced)',
    secSummary: '简介|Summary', secBackground: '历史背景|Historical background', secPeriod: '时期|Period', secGeo: '地理|Geography', secPeople: '人物|People', secSocial: '对社会的意义|Social significance',
    secScience: '科学知识|Scientific context', secCivil: '民用的一面|Civilian side', secMilestones: '大事记|Milestones', secHuman: '人们的经历|Human experiences', secFacts: '有趣的事实|Interesting facts',
    secMyths: '常见误解|Common misconceptions', secPhotos: '图片|Pictures', secTimeline: '时间线|Timeline', secRelated: '相关条目|Related articles', secGlossary: '词汇|Glossary', secQuiz: '小测验|Quiz',
    secSources: '资料来源与核实|Sources and verification', secReviewed: '编辑审阅日期|Last editorial review', secNumbers: '主要数字|Key numbers', secUsers: '使用国家（部分）|Used by (some countries)', sec3d: '3D 展品|3D exhibit',
    open3d: '打开 3D 展品|Open the 3D exhibit', view2d: '2D 步骤说明|2D step guide', bookmark: '收藏|Bookmark', bookmarked: '已收藏|Bookmarked',
    quizTitle: '军事历史知识挑战|Military History Challenge', quizBest: '最高分|Best', quizScore: '得分|Score', quizNew: '开始新一轮|Start a new round', quizContinue: '继续上次|Continue', quizReview: '复习错题|Review mistakes',
    quizRight: '答对了！|Correct!', quizWrong: '再想想：|Not quite:', quizDone: '完成！|Finished!', quizNoMistakes: '还没有错题。|No mistakes yet.', quizFrom: '来自展品|From exhibit',
    media: '图片与资料|Pictures and reading', mediaNote: '内容来自维基百科（CC BY-SA），未经本馆逐一审阅。|Content from Wikipedia (CC BY-SA), not reviewed item by item by this museum.',
    mediaOpen: '在浏览器打开|Open in browser', mediaNone: '这个条目没有找到摘要。|No summary was found for this entry.', mediaOffline: '离线时无法载入外部资料。|Outside material cannot load while offline.',
    passport: '学习护照|Learning passport', completion: '博物馆完成度|Museum completion', articlesSeen: '读过的条目|Articles discovered', learnTime: '学习时间|Learning time', accuracy: '答题正确率|Quiz accuracy',
    missionsDone: '完成的任务|Completed missions', badges: '徽章|Badges', recommend: '推荐下一步|Recommended next', exportData: '导出进度（JSON）|Export progress (JSON)', importData: '导入进度|Import progress',
    resetData: '清除全部进度|Reset all progress', resetConfirm: '确定要清除这台设备上的全部学习进度吗？这不能撤销。|Clear all learning progress on this device? This cannot be undone.', yes: '确定|Yes', cancel: '取消|Cancel',
    localNote: '进度只保存在这台设备的这个浏览器里。换设备前请先导出。没有云端同步。|Progress is saved only in this browser on this device. Export it before changing devices. There is no cloud sync.',
    importOk: '已导入进度。|Progress imported.', importBad: '这个文件不是有效的进度文件，没有导入任何内容。|This file is not a valid progress file, so nothing was imported.',
    offlinePack: '离线下载|Offline downloads', offlineCore: '核心内容（百科与界面）已可离线使用。|Core content (encyclopedia and interface) works offline.', offlineGet: '下载 3D 展品与图片|Download 3D exhibits and pictures',
    offlineDone: '已下载|Downloaded', offlineClear: '删除离线内容|Remove offline content', offlineNone: '这个浏览器不支持离线下载。|This browser does not support offline downloads.',
    illus: '示意图（艺术家绘制，非历史照片）|Illustration (artist-made, not a historical photo)', authentic: '历史资料摘要（文字）|Summary of historical sources (text)',
    experiences: '互动体验|Interactive experiences', galleries: '展厅|Galleries', exhibits: '展品|Exhibits', countries: '国家与地区|Countries', curator: '我来策展|Be the curator', junior: '小小探索家|Junior explorer',
    hint: '提示|Hint', check: '检查|Check', again: '再试一次|Try again', wellDone: '做得好！|Well done!', keepGoing: '继续加油！|Keep going!',
    save: '保存|Save', saved: '已保存|Saved', delete: '删除|Delete', caption: '说明文字|Caption', theme: '主题|Theme', myExhibitions: '我的展览|My exhibitions',
    about: '关于与说明|About and notes', fullscreen: '全屏|Full screen', exitFullscreen: '退出全屏|Exit full screen', mute: '静音|Mute', unmute: '打开声音|Unmute'
  });
  var lang = 'both';
  function part(s, i) { s = String(s == null ? '' : s); var k = s.indexOf('|'); return k < 0 ? s : i ? s.slice(k + 1) : s.slice(0, k); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function str(s) { return Object.prototype.hasOwnProperty.call(D, s) ? D[s] : s; }
  MM.esc = esc; MM.part = part;
  /* bilingual html */
  MM.B = function (s) { s = String(str(s) == null ? '' : str(s)); if (s.indexOf('|') < 0) return esc(s); return '<span class="zh" lang="zh-Hans">' + esc(part(s, 0)) + '</span><span class="en" lang="en">' + esc(part(s, 1)) + '</span>'; };
  /* plain text in the chosen language(s): for attributes, canvas signage and speech */
  MM.tx = function (s, l) { s = String(str(s)); l = l || lang; if (s.indexOf('|') < 0) return s; return l === 'zh' ? part(s, 0) : l === 'en' ? part(s, 1) : part(s, 0) + ' · ' + part(s, 1); };
  MM.getLang = function () { return lang; };
  MM.setLang = function (l) {
    if (['zh', 'en', 'both'].indexOf(l) < 0) l = 'both';
    lang = l; document.body.dataset.lang = l; document.documentElement.lang = l === 'en' ? 'en' : 'zh-Hans';
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-attr]'), function (el) { el.getAttribute('data-i18n-attr').split(',').forEach(function (pair) { var p = pair.split(':'); el.setAttribute(p[0], MM.tx(p[1])); }); });
    document.dispatchEvent(new CustomEvent('mm-lang', { detail: l }));
  };
  /* search normalisation: case, width, punctuation, spaces; Chinese characters kept */
  MM.norm = function (s) {
    s = String(s == null ? '' : s).normalize('NFKC').toLowerCase();
    return s.replace(/[\u2010-\u2015\-_.,;:!?'"“”‘’()（）\[\]{}【】《》<>·•、，。！？：；／\/\\|+*&^%$#@~`]/g, ' ').replace(/\s+/g, ' ').trim();
  };
  MM.compact = function (s) { return MM.norm(s).replace(/ /g, ''); };
})();
