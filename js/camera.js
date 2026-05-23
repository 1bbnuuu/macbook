let pbStream    = null;
    let pbCamOn     = false;
    let pbMode      = 'photo';
    let pbShooting  = false;
    let pbRecording = false;
    let pbMediaRec  = null;
    let pbGridOn    = false;
    let pbPhotos    = [];
    let pbSelIdx    = -1;
    let pbMinimized = false;
    let pbMaximized = false;
    let pbPrevRect  = {};

    function pbOpen() {
      document.getElementById('active-app-name').textContent = 'Photo Booth';
      document.getElementById('dock-booth').querySelector('.dock-dot').style.opacity = '1';
      document.getElementById('pb-thumbs').style.display = 'none';
      const w = document.getElementById('pb-window');
      w.style.left = '50%';
      w.style.display = 'flex';
      w.style.opacity = '0';
      w.style.transform = ' translateY(60px)';
      requestAnimationFrame(() => {
        w.style.transition = 'opacity .2s ease, transform .2s cubic-bezier(.34,1.56,.64,1)';
        w.style.opacity = '1';
        w.style.transform = 'translateY(0)';
        setTimeout(() => { w.style.transition = ''; pbUpdSize(); }, 220);
      });
      pbStartCam();
    }

      function pbClose() {
        document.getElementById('active-app-name').textContent = 'Finder';
        document.getElementById('dock-booth').querySelector('.dock-dot').style.opacity = '';
        const w = document.getElementById('pb-window');
        const rect = w.getBoundingClientRect();
        
        w.style.left = rect.left + 'px';
        w.style.transform = 'none';
        
        w.style.transition = 'opacity .22s ease, transform .22s cubic-bezier(.4,0,.2,1)';
        w.style.opacity = '0';
        w.style.transform = 'translateY(60px)';
        
        setTimeout(() => {
          w.style.display = 'none';
          w.style.opacity = '';
          w.style.transform = '';
          w.style.transition = '';
          // w.style.left = '50%';
          pbStopCam();
          pbMinimized = false;
          pbMaximized = false;
        }, 230);
      }

    function pbMinimize() {
      const w = document.getElementById('pb-window');
      pbMinimized = !pbMinimized;
      w.style.transition = 'height .22s cubic-bezier(.4,0,.2,1)';
      if (pbMinimized) {
        pbPrevRect.height = w.style.height || '520px';
        w.style.height = '38px';
        w.style.overflow = 'hidden';
      } else {
        w.style.height = pbPrevRect.height || '520px';
        setTimeout(() => { w.style.overflow = ''; }, 230);
      }
      setTimeout(() => { w.style.transition = ''; pbUpdSize(); }, 250);
    }

    function pbMaximize() {
      const w = document.getElementById('pb-window');
      if (!pbMaximized) {
        pbPrevRect = {
          left: w.style.left,
          top: w.style.top,
          width: w.style.width,
          height: w.style.height,
          transform: w.style.transform,
          borderRadius: w.style.borderRadius
        };
        w.style.transition = 'all .22s cubic-bezier(.4,0,.2,1)';
        w.style.left = '0';
        w.style.top = '0';
        w.style.transform = 'none';
        w.style.width = '100vw';
        w.style.height = '100vh';
        w.style.borderRadius = '0';
        pbMaximized = true;
      } else {
        w.style.transition = 'all .22s cubic-bezier(.4,0,.2,1)';
        w.style.left        = pbPrevRect.left   || '50%';
        w.style.top         = pbPrevRect.top    || '44px';
        w.style.width       = pbPrevRect.width  || '660px';
        w.style.height      = pbPrevRect.height || '520px';
        w.style.transform   = pbPrevRect.transform || 'translateX(-50%)';
        w.style.borderRadius = pbPrevRect.borderRadius || '12px';
        pbMaximized = false;
      }
      setTimeout(() => { w.style.transition = ''; pbUpdSize(); }, 250);
    }

    function pbUpdSize() {
      const w = document.getElementById('pb-window');
      document.getElementById('pb-size').textContent =
        Math.round(w.offsetWidth) + ' × ' + Math.round(w.offsetHeight);
    }

    (function initDragResize() {
  const w   = document.getElementById('pb-window');
  const tb  = document.getElementById('pb-titlebar');
  const MIN_W = 380, MIN_H = 300;
  let drag = null;

  const handles = [
    { d:'n',  style:'top:-4px;left:8px;height:8px;width:calc(100% - 16px);cursor:ns-resize;' },
    { d:'s',  style:'bottom:-4px;left:8px;height:8px;width:calc(100% - 16px);cursor:ns-resize;' },
    { d:'e',  style:'right:-4px;top:8px;width:8px;height:calc(100% - 16px);cursor:ew-resize;' },
    { d:'w',  style:'left:-4px;top:8px;width:8px;height:calc(100% - 16px);cursor:ew-resize;' },
    { d:'nw', style:'top:-4px;left:-4px;width:16px;height:16px;cursor:nwse-resize;' },
    { d:'ne', style:'top:-4px;right:-4px;width:16px;height:16px;cursor:nesw-resize;' },
    { d:'sw', style:'bottom:-4px;left:-4px;width:16px;height:16px;cursor:nesw-resize;' },
    { d:'se', style:'bottom:-4px;right:-4px;width:16px;height:16px;cursor:nwse-resize;' },
  ];

  handles.forEach(({ d, style }) => {
    const el = document.createElement('div');
    el.dataset.d = d;
    el.style.cssText = `position:absolute;${style}z-index:9999;`;
    w.appendChild(el);

    el.addEventListener('mousedown', e => {
      e.preventDefault(); e.stopPropagation();
      fixPosition();
      const r = w.getBoundingClientRect();
      drag = {
        type: 'resize', dir: d,
        sx: e.clientX, sy: e.clientY,
        ox: r.left, oy: r.top,
        ow: r.width, oh: r.height
      };
      w.style.transition = 'none';
      document.body.style.cursor = getComputedStyle(el).cursor;
    });
  });

  function fixPosition() {
    const r = w.getBoundingClientRect();
    w.style.transform = 'none';
    w.style.left   = r.left + 'px';
    w.style.top    = r.top  + 'px';
    w.style.width  = r.width  + 'px';
    w.style.height = r.height + 'px';
  }

  tb.addEventListener('mousedown', e => {
    if (e.target.dataset.d) return;
    if (e.target.closest('[data-d]')) return;
    e.preventDefault();
    fixPosition();
    const r = w.getBoundingClientRect();
    drag = {
      type: 'move',
      sx: e.clientX, sy: e.clientY,
      ox: r.left, oy: r.top,
      ow: r.width, oh: r.height
    };
    w.style.transition = 'none';
    document.body.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    let { ox, oy, ow, oh } = drag;
    let nx = ox, ny = oy, nw = ow, nh = oh;

    if (drag.type === 'move') {
      nx = ox + dx;
      ny = Math.max(28, oy + dy);
    } else {
      const d = drag.dir;
      if (d.includes('e')) nw = Math.max(MIN_W, ow + dx);
      if (d.includes('s')) nh = Math.max(MIN_H, oh + dy);
      if (d.includes('w')) {
        const cw = Math.max(MIN_W, ow - dx);
        nx = ox + (ow - cw);
        nw = cw;
      }
      if (d.includes('n')) {
        const ch = Math.max(MIN_H, oh - dy);
        ny = Math.max(28, oy + (oh - ch));
        nh = ch;
      }
    }

    w.style.left   = nx + 'px';
    w.style.top    = ny + 'px';
    w.style.width  = nw + 'px';
    w.style.height = nh + 'px';
    pbUpdSize();
  });

  document.addEventListener('mouseup', () => {
    if (!drag) return;
    drag = null;
    document.body.style.cursor = '';
  });
})();

    async function pbStartCam() {
      const off  = document.getElementById('pb-off');
      const load = document.getElementById('pb-loading');
      const err  = document.getElementById('pb-err');
      const live = document.getElementById('pb-live');

      off.style.display  = 'none';
      err.style.display  = 'none';
      load.style.display = 'flex';

      try {
        pbStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true
        });
        const v = document.getElementById('pb-vid');
        v.srcObject = pbStream;
        await v.play();
        pbCamOn = true;
        load.style.display = 'none';
        live.style.display = 'block';
      } catch(e) {
        load.style.display = 'none';
        err.style.display  = 'flex';
      }
    }

    function pbStopCam() {
      if (pbStream) pbStream.getTracks().forEach(t => t.stop());
      pbStream = null;
      pbCamOn  = false;
      pbShowLive();
    }

function pbSetMode(m, btn) {
  pbMode = m;

  document.querySelectorAll('.mode-btn').forEach(b => {
    b.classList.remove('active', 'bg-white/15', 'text-white');
    b.classList.add('text-white/50');
  });

  btn.classList.add('active', 'bg-white/15', 'text-white');
  btn.classList.remove('text-white/50');

  document.getElementById('pb-shutter-inner').style.borderRadius =
    m === 'video' ? '5px' : '50%';
}

    function pbToggleGrid() {
      pbGridOn = !pbGridOn;
      document.getElementById('pb-grid-ov').style.opacity = pbGridOn ? '1' : '0';
      document.getElementById('pb-efek-btn').classList.toggle('on', pbGridOn);
    }

    function pbFlash() {
      const f = document.getElementById('pb-flash');
      f.style.transition = 'none';
      f.style.opacity = '0.92';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          f.style.transition = 'opacity .45s ease-out';
          f.style.opacity = '0';
        });
      });
    }

    function pbCapture() {
      if (!pbStream) return null;
      const v = document.getElementById('pb-vid');
      const c = document.getElementById('pb-canvas');
      c.width  = v.videoWidth  || 640;
      c.height = v.videoHeight || 480;
      const ctx = c.getContext('2d');
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(v, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.92);
    }

    async function pbCountdown(n) {
      const el = document.getElementById('pb-countdown');
      el.style.display = 'block';
      for (let i = n; i > 0; i--) {
        el.textContent = i;
        await sleep(1000);
      }
      el.style.display = 'none';
    }

    function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function pbShowLive() {
  const preview = document.getElementById('pb-preview');
  if (preview) preview.style.display = 'none';
  document.querySelectorAll('.pb-thumb').forEach(t => t.classList.remove('active'));
  pbSelIdx = -1;

  if (pbCamOn) {
    document.getElementById('pb-live').style.display = 'block';
  } else {
    document.getElementById('pb-off').style.display = 'flex';
  }
}
function pbShowPhoto(dataUrl) {
  document.getElementById('pb-live').style.display = 'none';
  document.getElementById('pb-off').style.display = 'none';

  let preview = document.getElementById('pb-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.id = 'pb-preview';
    preview.style.cssText = 'width:100%;height:100%;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#111;cursor:pointer;';
    const pImg = document.createElement('img');
    pImg.id = 'pb-preview-img';
    pImg.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;';
    preview.appendChild(pImg);
    document.getElementById('pb-viewfinder').appendChild(preview);

    preview.onclick = () => pbShowLive();
  }

  document.getElementById('pb-preview-img').src = dataUrl;
  preview.style.display = 'flex';
}
function pbAddThumb(dataUrl) {
  const idx = pbPhotos.length - 1;
  document.getElementById('pb-thumbs').style.display = 'flex';

  const wrap = document.createElement('div');
  wrap.className = 'pb-thumb';

  const img = document.createElement('img');
  img.src = dataUrl;
  img.alt = 'Foto ' + (idx + 1);

  wrap.appendChild(img);
  document.getElementById('pb-thumbs').appendChild(wrap);

  wrap.onclick = () => {
    const alreadyActive = wrap.classList.contains('active');

    if (alreadyActive) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'photobooth-' + Date.now() + (dataUrl.startsWith('blob') ? '.webm' : '.jpg');
      a.click();
    } else {
      document.querySelectorAll('.pb-thumb').forEach(t => t.classList.remove('active'));
      wrap.classList.add('active');
      pbSelIdx = idx;
      pbShowPhoto(dataUrl);
    }
  };

  wrap.scrollIntoView({ behavior: 'smooth', inline: 'end' });
}

    async function pbTakePhoto() {
      if (!pbCamOn || pbShooting) return;
      pbShooting = true;
      const d = parseInt(document.getElementById('pb-timer').value) || 0;
      if (d > 0) await pbCountdown(d);
      pbFlash();
      await sleep(60);
      const data = pbCapture();
      if (data) { pbPhotos.push(data); pbAddThumb(data); }
      pbShooting = false;
    }

    async function pbTakeBurst() {
      if (!pbCamOn || pbShooting) return;
      pbShooting = true;
      const d = parseInt(document.getElementById('pb-timer').value) || 0;
      if (d > 0) await pbCountdown(d);
      for (let i = 0; i < 4; i++) {
        pbFlash();
        await sleep(60);
        const data = pbCapture();
        if (data) { pbPhotos.push(data); pbAddThumb(data); }
        await sleep(380);
      }
      pbShooting = false;
    }

    function pbStartVideo() {
      if (!pbStream || pbRecording) return;
      const chunks = [];
      try {
        pbMediaRec = new MediaRecorder(pbStream);
      } catch(e) {
        pbMediaRec = new MediaRecorder(pbStream, { mimeType: 'video/webm' });
      }
      pbMediaRec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
      pbMediaRec.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url  = URL.createObjectURL(blob);
        const c = document.getElementById('pb-canvas');
        const v = document.getElementById('pb-vid');
        c.width  = v.videoWidth  || 640;
        c.height = v.videoHeight || 480;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.font = `${c.height * 0.15}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('▶', c.width / 2, c.height / 2);
        const thumbData = c.toDataURL();
        pbPhotos.push(url);
        pbAddThumb(thumbData);
      };
      pbMediaRec.start();
      pbRecording = true;
      document.getElementById('pb-shutter').classList.add('recording');
    }

    function pbStopVideo() {
      if (!pbRecording || !pbMediaRec) return;
      pbMediaRec.stop();
      pbRecording = false;
      document.getElementById('pb-shutter').classList.remove('recording');
    }

    function pbShutter() {
      if (!pbCamOn) { pbStartCam(); return; }
      if (pbMode === 'photo')  pbTakePhoto();
      else if (pbMode === 'burst') pbTakeBurst();
      else { pbRecording ? pbStopVideo() : pbStartVideo(); }
    }