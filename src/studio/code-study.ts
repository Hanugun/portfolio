export function createCodeStudy(root:HTMLElement,_ko:boolean){
  const surface=root.querySelector<HTMLElement>('.code-study')!;
  const frame=surface.querySelector<HTMLIFrameElement>('iframe')!;
  const action=(value:string)=>frame.contentWindow?.postMessage({type:'codehelper-native-action',action:value},location.origin);
  function open(){
    surface.hidden=false;
    if(!frame.hasAttribute('src'))frame.src=frame.dataset.nativeSrc!;
    else action('state'); // Rebuilt room controls need the existing session state.
  }
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==frame.contentWindow||event.data?.type!=='codehelper-native-state')return;
    if(Number.isFinite(event.data.height)&&event.data.height>0)surface.style.setProperty('--native-height',`${Math.min(12000,event.data.height)}px`);
    root.querySelectorAll<HTMLButtonElement>('[data-native-action="previous"]').forEach(button=>button.disabled=event.data.position<=0);
    root.querySelectorAll<HTMLButtonElement>('[data-native-action="next"]').forEach(button=>button.disabled=event.data.position>=event.data.drawn-1);
    const status=root.querySelector<HTMLElement>('.native-draw-status');if(status)status.textContent=event.data.title??'';
    surface.dispatchEvent(new CustomEvent('native-resize',{bubbles:true}));
  });
  root.addEventListener('click',event=>{const button=(event.target as Element).closest<HTMLElement>('[data-native-action]');if(button)action(button.dataset.nativeAction!);});
  return{open,draw(){action('draw');},close(){surface.hidden=true;}};
}
