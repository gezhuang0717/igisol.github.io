/* Explicit mobile-menu state, independent of the theme's link-only close helper. */
(() => {
  'use strict';
  const menu=document.getElementById('menu-button');
  const control=document.getElementById('menu-controller');
  const panel=document.getElementById('menu-wrapper');
  const close=panel?.querySelector('[data-zg-menu-close]');
  if(!menu||!control||!panel||!close||menu.dataset.zgMenuReady)return;
  const sync=()=>menu.setAttribute('aria-expanded',String(control.checked));
  function setOpen(open,restoreFocus=false){
    if(control.checked!==open){
      control.checked=open;
      control.dispatchEvent(new Event('change',{bubbles:true}));
    }
    sync();
    if(restoreFocus)menu.focus({preventScroll:true});
  }
  control.addEventListener('change',()=>{
    sync();
    if(control.checked)close.focus({preventScroll:true});
  });
  menu.addEventListener('keydown',event=>{
    if(event.target!==menu||!['Enter',' '].includes(event.key))return;
    event.preventDefault();
    setOpen(!control.checked);
  });
  function dismiss(event){
    event.preventDefault();
    event.stopPropagation();
    setOpen(false,true);
  }
  close.addEventListener('click',dismiss);
  close.addEventListener('keydown',event=>{
    if(['Enter',' '].includes(event.key))dismiss(event);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&control.checked)dismiss(event);
  },true);
  panel.addEventListener('click',event=>{
    if(event.target===panel)dismiss(event);
    else if(event.target.closest('a[href]'))setOpen(false);
  });
  const desktop=window.matchMedia('(min-width:1280px)');
  desktop.addEventListener('change',event=>{if(event.matches)setOpen(false);});
  sync();
  menu.dataset.zgMenuReady='true';
})();
