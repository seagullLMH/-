/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图标渲染模块。图标全部来自 iconfont.cn 图标项目（frontend/fonts/lvmohan_iconfont.css），
 *       页面里只写 <span data-lvmohan-icon="home"></span>，由本模块统一渲染成
 *       <i class="lvmohan_icon lvmohan-icon-home"></i>，换图标只需改 lvmohan_ICON_MAP 一处。
 */

(function () {
  // 逻辑图标名 → iconfont 字体类名（不含 lvmohan-icon- 前缀）
  var lvmohan_ICON_MAP = {
    // 底部导航
    home: 'home',
    playlist: 'playlist',
    rank: 'rank',
    robot: 'robot',
    mine: 'user',
    // 顶部 / 通用
    menu: 'menu',
    search: 'search',
    back: 'back',
    forward: 'forward',
    close: 'close',
    plus: 'plus',
    minus: 'minus',
    more: 'more',
    arrow: 'chevron-right',
    collapse: 'chevron-down',
    scan: 'scan',
    refresh: 'refresh',
    check: 'check',
    info: 'info',
    list: 'playlist',
    grid: 'grid',
    image: 'image',
    trash: 'trash',
    edit: 'edit',
    share: 'share',
    settings: 'settings',
    lock: 'lock',
    eye: 'eye',
    clock: 'clock',
    bell: 'bell',
    message: 'message',
    feedback: 'feedback',
    chart: 'chart',
    star: 'star',
    // 内容
    cloud: 'cloud',
    video: 'video',
    note: 'note',
    artist: 'artist',
    genre: 'genre',
    recognize: 'recognize',
    audiobook: 'audiobook',
    shop: 'shop',
    ticket: 'ticket',
    timer: 'timer',
    bulb: 'bulb',
    dress: 'dress',
    card: 'card',
    vip: 'vip',
    fire: 'flame',
    recommend: 'sparkle',
    sparkle: 'sparkle',
    together: 'together',
    post: 'post',
    addPlaylist: 'add-playlist',
    // 播放器
    play: 'play',
    pause: 'pause',
    prev: 'prev',
    next: 'next',
    loop: 'repeat',
    single: 'repeat-one',
    shuffle: 'shuffle',
    headphones: 'headset',
    sound: 'volume',
    mute: 'mute',
    heart: 'heart',
    comment: 'comment',
    download: 'download',
    mic: 'mic'
  };

  /**
   * 生成图标 HTML
   * @param {String} lvmohan_name 逻辑图标名
   * @param {String} lvmohan_class 附加类名
   * @returns {String} 图标字符串
   */
  function lvmohan_icon(lvmohan_name, lvmohan_class) {
    var lvmohan_key = lvmohan_ICON_MAP[lvmohan_name] || lvmohan_name;
    return (
      '<i class="lvmohan_icon lvmohan-icon lvmohan-icon-' +
      lvmohan_key +
      (lvmohan_class ? ' ' + lvmohan_class : '') +
      '" aria-hidden="true"></i>'
    );
  }

  /**
   * 把容器内所有 data-lvmohan-icon 的占位元素替换成图标
   * @param {Element|Document} lvmohan_root 容器
   */
  function lvmohan_renderIcons(lvmohan_root) {
    var lvmohan_scope = lvmohan_root || document;
    var lvmohan_nodes = lvmohan_scope.querySelectorAll('[data-lvmohan-icon]');
    Array.prototype.forEach.call(lvmohan_nodes, function (lvmohan_node) {
      var lvmohan_name = lvmohan_node.getAttribute('data-lvmohan-icon');
      if (!lvmohan_name) return;
      lvmohan_node.innerHTML = lvmohan_icon(lvmohan_name);
      lvmohan_node.removeAttribute('data-lvmohan-icon');
    });
  }

  window.lvmohan_icon = lvmohan_icon;
  window.lvmohan_renderIcons = lvmohan_renderIcons;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      lvmohan_renderIcons(document);
    });
  } else {
    lvmohan_renderIcons(document);
  }
})();
