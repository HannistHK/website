/* Home hero: oxblood and espresso ink slowly moving in water, with thin champagne wisps (WebGL).
   Pauses when off screen or in a background tab; still frame for reduced motion; CSS gradient if no WebGL. */
(function () {
  "use strict";
  var W = window, D = document;
  var cv = D.querySelector("[data-ink]"); if (!cv) return;
  var REDUCE = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power" }) || cv.getContext("experimental-webgl");
  if (!gl) { cv.style.display = "none"; return; }   // the container's CSS gradient shows instead

  var FS = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform vec2 r;uniform float t;uniform vec2 m;",
    // sine-free hash: stays random on phone GPUs (the old sin() hash collapsed to one flat colour there)
    "float h(vec2 p){p=mod(p,289.);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*n(p);p=R*p*2.03;a*=.5;}return v;}",
    "void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;vec2 p=uv*1.35;float s=t*.035;",
    "vec2 mm=(m-.5)*vec2(r.x/r.y,1.);float d=exp(-3.5*dot(uv-mm,uv-mm));",
    "vec2 q=vec2(fbm(p+vec2(0.,s)),fbm(p+vec2(5.2,1.3)-s*.7));",
    "vec2 w=vec2(fbm(p+3.2*q+vec2(1.7,9.2)+s*1.3+d*.35),fbm(p+3.2*q+vec2(8.3,2.8)-s*.9-d*.25));",
    "float f=fbm(p+3.6*w);",
    "vec3 es=vec3(.165,.102,.078),ox=vec3(.353,.063,.094),oxh=vec3(.43,.1,.137),ch=vec3(.918,.851,.722);",
    "vec3 c=mix(es*.6,es,smoothstep(.1,.45,f));",
    "c=mix(c,ox,smoothstep(.35,.62,f));",
    "c=mix(c,oxh,smoothstep(.55,.75,f)*smoothstep(.2,.9,length(q))*.8);",
    "float fil=smoothstep(.66,.86,f)*smoothstep(.45,1.,w.x);",
    "c=mix(c,ch,fil*.8);",
    "c*=1.-.42*dot(uv*vec2(.8,1.),uv*vec2(.8,1.));",
    "gl_FragColor=vec4(c,1.);}"
  ].join("\n");
  var vs = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vs, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"); gl.compileShader(vs);
  var fs = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fs, FS); gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) { cv.style.display = "none"; return; }
  var prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog); gl.useProgram(prog);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uM = gl.getUniformLocation(prog, "m");

  var mx = 0.5, my = 0.5, sx = 0.5, sy = 0.5, running = true, t0 = performance.now(), prev = 0;
  W.addEventListener("pointermove", function (e) {
    var b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = (e.clientY - b.top) / b.height;
  }, { passive: true });

  function size() {
    var scale = Math.min(W.devicePixelRatio || 1, 1.5) * (W.innerWidth < 700 ? 0.5 : 0.6);
    var w = Math.max(1, Math.round(cv.clientWidth * scale)), h = Math.max(1, Math.round(cv.clientHeight * scale));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  }
  function draw(ts) {
    size();
    var dt = prev ? Math.min(0.05, (ts - prev) / 1000) : 0.016; prev = ts;
    var k = 1 - Math.pow(1 - 0.05, dt * 60);
    sx += (mx - sx) * k; sy += (my - sy) * k;
    gl.uniform2f(uR, cv.width, cv.height);
    gl.uniform1f(uT, REDUCE ? 20 : ((ts - t0) / 1000) % 6000 + 20);
    gl.uniform2f(uM, sx, 1 - sy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(ts) {
    if (!running) return;
    draw(ts);
    W.requestAnimationFrame(loop);
  }
  if (REDUCE) { draw(performance.now()); W.addEventListener("resize", function () { draw(performance.now()); }); return; }
  if ("IntersectionObserver" in W) {
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !running) { running = true; prev = 0; W.requestAnimationFrame(loop); } else if (!vis) running = false;
    }).observe(cv);
  }
  D.addEventListener("visibilitychange", function () { if (D.hidden) running = false; else if (!running) { running = true; W.requestAnimationFrame(loop); } });
  W.requestAnimationFrame(loop);
})();
