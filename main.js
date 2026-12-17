"use strict";
const $ = selector => document.querySelector(selector);
const menu = $('#menu');
function setMenu(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false); menu.focus();
  }
});
document.addEventListener('focusin', e => { if (!e.target.closest('header')) setMenu(false); });
const player = $('#player');
function play(sermon, link) {
  const frame = document.createElement('iframe');
  frame.title = sermon.title;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.src = 'https://www.youtube-nocookie.com/embed/' + sermon.id + '?autoplay=1&rel=0';
  $('#screen').replaceChildren(frame);
  $('#video-title').textContent = sermon.title;
  $('#video-info').textContent = sermon.passage + ' · ' + sermon.pastor + ' 목사';
  $('#watch').href = link;
  player.showModal();
}
$('#close').onclick = () => player.close();
player.addEventListener('close', () => $('#screen').replaceChildren());
player.onclick = e => { if(e.target === player) player.close(); };

const list = $('#list');
const more = $('.more');
const options = document.querySelectorAll('[data-filter]');
let selected = '전체';
let expanded = false;

function element(type, name, text) {
  const node = document.createElement(type);
  node.className = name;
  if (text) node.textContent = text;
  return node;
}
function card(item) {
  const a = element('a', 'card');
  a.href = 'https://www.youtube.com/watch?v=' + item.id;
  a.target = '_blank';
  a.rel = 'noopener';
  const cover = element('div','thumb');
  const image = new Image();
  image.alt = '';
  image.src = './assets/' + item.image;
  cover.append(image,element('span','time',item.duration),element('span','play'));
  const meta = element('div','meta');
  meta.append(element('span','',item.service), element('time','',item.date));
  a.append(cover,meta,element('h3','',item.title),element('p','',item.passage + '  ·  ' + item.pastor + ' 목사'));
  a.onclick = e => {
    if (location.protocol === 'file:' || !player.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    play(item, a.href);
  };
  return a;
}
function render() {
  const items = sermons.filter(s => selected === '전체' || s.service === selected);
  list.replaceChildren(...(expanded ? items : items.slice(0,3)).map(card));
  more.hidden = items.length <= 3;
  more.setAttribute('aria-expanded',String(expanded));
  more.querySelector('span').textContent = expanded ? '접기' : '전체보기';
  options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter === selected)));
}
options.forEach(button => button.onclick = () => {
  selected = button.dataset.filter;
  expanded = false;
  render();
});
more.onclick = () => { expanded = !expanded; render(); };
render();

let timer;
$('#copy-address').onclick = async () => {
  const text = $('#address').textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren($('#address'));
    if (!document.execCommand('copy')) {
      window.prompt('아래 주소를 복사해 주세요.',text);return;
    }
    selection.removeAllRanges();
  }
  const label = $('#copy-address span');
  label.textContent = '복사 완료';
  clearTimeout(timer);
  timer = setTimeout(() => label.textContent = '복사', 2000);
};
