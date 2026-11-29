/** Actual local video slices from chapters1–4, max6s each/8MB total. No external data. */
export class GameplayRecording{
 url:string|undefined;readonly chapters:number[]=[];private recorder:MediaRecorder|null=null;private stream:MediaStream|null=null;private chunks:Blob[]=[];private timer:ReturnType<typeof setTimeout>|undefined;private bytes=0;private disposed=false;
 start(canvas:HTMLCanvasElement,chapter=1){if(this.disposed||this.url||chapter<1||chapter>4||this.chapters.includes(chapter))return;
  try{
   if(!this.recorder){if(typeof MediaRecorder==='undefined'||!canvas.captureStream)return;const mime=['video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));if(!mime)return;this.stream=canvas.captureStream(12);const recorder=new MediaRecorder(this.stream,{mimeType:mime,videoBitsPerSecond:450000});this.recorder=recorder;
    recorder.ondataavailable=e=>{if(this.disposed)return;if(e.data.size){if(this.bytes+e.data.size<=8_000_000){this.chunks.push(e.data);this.bytes+=e.data.size;}else if(recorder.state!=='inactive')recorder.stop();}};
    recorder.onstop=()=>{if(!this.disposed&&this.chunks.length)this.url=URL.createObjectURL(new Blob(this.chunks,{type:mime}));this.chunks=[];this.stream?.getTracks().forEach(t=>t.stop());};recorder.start(500);
   }else if(this.recorder.state==='paused')this.recorder.resume();else if(this.recorder.state==='inactive')return;
   this.chapters.push(chapter);if(this.timer)clearTimeout(this.timer);this.timer=setTimeout(()=>{if(chapter===4)this.stop();else if(this.recorder?.state==='recording'){this.recorder.requestData();this.recorder.pause();}},6000);
  }catch{this.stream?.getTracks().forEach(t=>t.stop());this.recorder=null;}
 }
 stop(){if(this.timer)clearTimeout(this.timer);if(this.recorder&&this.recorder.state!=='inactive')this.recorder.stop();}
 dispose(){this.disposed=true;this.stop();this.chunks=[];if(this.url)URL.revokeObjectURL(this.url);this.url=undefined;this.stream?.getTracks().forEach(t=>t.stop());}
}
