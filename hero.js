/* ตัวละคร 3D ของแต่ละสายการเรียน (สร้างจากรูปทรงพื้นฐานด้วย three.js) */
(function () {
  var CLASSES = {
    "Graphics":       { key: "gfx",    title: "Pixel Artist",   main: 0xff3d9a, dark: 0x2a1030, accent: 0xffd23f, css: "#ff3d9a" },
    "Data Science":   { key: "data",   title: "Data Wizard",    main: 0x2f8bff, dark: 0x0e1c3d, accent: 0x6ff7ff, css: "#3aa0ff" },
    "Infrastructure": { key: "infra",  title: "Cloud Guardian", main: 0x1fc977, dark: 0x0c2a22, accent: 0xffb02e, css: "#2fd17c" },
    "rookie":         { key: "rookie", title: "Rookie",         main: 0x8f9bb3, dark: 0x1c2233, accent: 0xffd23f, css: "#ffd23f" }
  };
  function classOf(track) { return CLASSES[track] || CLASSES.rookie; }

  var T = window.THREE, state = null;

  function mesh(geo, mat, x, y, z, parent) {
    var m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (parent) parent.add(m);
    return m;
  }

  var WEAPONS = ["ดาบพลังงาน", "คทาเวท", "หอกปากกา"];
  var ARMORS = ["ชุดประจำสาย", "Shadow", "Royal"];
  var DEFAULT_WEAPON = { gfx: 2, data: 1, infra: 0, rookie: 0 };
  var GEAR_KEY = "dit68_hero_gear";
  var COLORS = [["แดง", 0xff3b3b], ["ส้ม", 0xff8a1f], ["เหลือง", 0xffd23f], ["เขียวมะนาว", 0xa6f03c], ["เขียว", 0x1fc977], ["เขียวน้ำทะเล", 0x18c8b0],
                ["ฟ้า", 0x35d6ff], ["น้ำเงิน", 0x2f8bff], ["คราม", 0x5b5bff], ["ม่วง", 0xa25bff], ["ชมพู", 0xff3d9a], ["ขาวเงิน", 0xe6ecf7]];
  var gear = { weapon: null, armor: 0, color: null };
  try { var gsaved = JSON.parse(localStorage.getItem(GEAR_KEY)); if (gsaved) gear = { weapon: gsaved.weapon, armor: gsaved.armor || 0, color: gsaved.color == null ? null : gsaved.color }; } catch (e) {}
  function saveGear() { try { localStorage.setItem(GEAR_KEY, JSON.stringify(gear)); } catch (e) {} }

  function palette(c, armor) {
    // สีที่ผู้เล่นเลือก: ชุดประจำสายเปลี่ยนสีเกราะ ส่วน Shadow/Royal เปลี่ยนสีแสงและผ้าคลุม
    if (gear.color != null && COLORS[gear.color]) {
      var col = COLORS[gear.color][1];
      c = { main: col, dark: new T.Color(col).multiplyScalar(0.2).getHex(), accent: col === c.accent ? 0xffffff : c.accent, key: c.key };
    }
    if (armor === 1) return { main: 0x36425f, dark: 0x10141f, accent: c.main, cape: c.main, metal: 0.5, rough: 0.35, emis: 0x0b1020 };
    if (armor === 2) return { main: 0xffc21f, dark: 0xf4f0e2, accent: c.main, cape: gear.color != null ? c.main : 0xc4162f, metal: 0.3, rough: 0.3, emis: 0x5a3a00, darkMetal: 0.15 };
    return { main: c.main, dark: c.dark, accent: c.accent, cape: c.accent, metal: 0.45, rough: 0.35 };
  }

  function buildWeapon(idx, mats) {
    var w = new T.Group();
    if (idx === 1) {                                                                   // คทาเวท
      mesh(new T.CylinderGeometry(0.05, 0.05, 2.3, 6), mats.steel, 0, 0.35, 0, w);
      w.userData.spin = [[mesh(new T.IcosahedronGeometry(0.2, 0), mats.glow, 0, 1.7, 0, w), 1.2, 1.8],
                         [mesh(new T.TorusGeometry(0.34, 0.025, 6, 24), mats.glow, 0, 1.7, 0, w), 2.4, 0.6]];
    } else if (idx === 2) {                                                            // หอกปากกา
      mesh(new T.CylinderGeometry(0.06, 0.06, 1.9, 6), mats.steel, 0, 0.3, 0, w);
      mesh(new T.CylinderGeometry(0.09, 0.09, 0.3, 6), mats.armor, 0, 1.1, 0, w);
      mesh(new T.ConeGeometry(0.11, 0.36, 6), mats.glow, 0, 1.43, 0, w);
    } else {                                                                           // ดาบพลังงาน
      mesh(new T.CylinderGeometry(0.05, 0.05, 0.34, 6), mats.steel, 0, -0.02, 0, w);
      mesh(new T.BoxGeometry(0.42, 0.07, 0.12), mats.steel, 0, 0.18, 0, w);
      mesh(new T.BoxGeometry(0.13, 1.55, 0.05), mats.glow, 0, 1.0, 0, w);
      var tip = mesh(new T.ConeGeometry(0.075, 0.2, 4), mats.glow, 0, 1.87, 0, w); tip.scale.z = 0.4; tip.rotation.y = Math.PI / 4;
    }
    return w;
  }

  function buildHero(c, weaponIdx, armorIdx) {
    var p = palette(c, armorIdx);
    var g = new T.Group(); g.rotation.order = "YXZ";
    var armor = new T.MeshStandardMaterial({ color: p.main, metalness: p.metal, roughness: p.rough, flatShading: true, emissive: p.emis || 0x000000 });
    var dark = new T.MeshStandardMaterial({ color: p.dark, metalness: p.darkMetal == null ? 0.6 : p.darkMetal, roughness: 0.5, flatShading: true });
    var steel = new T.MeshStandardMaterial({ color: 0xdfe7f5, metalness: 0.8, roughness: 0.25, flatShading: true });
    var glow = new T.MeshBasicMaterial({ color: p.accent });
    var spin = [], orbit = new T.Group(), legs = [], arms = [];

    // ขา (หมุนจากสะโพกได้) และรองเท้า
    [-1, 1].forEach(function (s) {
      var leg = new T.Group(); leg.position.set(0.2 * s, 0.82, 0); g.add(leg);
      mesh(new T.BoxGeometry(0.26, 0.62, 0.3), dark, 0, -0.32, 0, leg);
      mesh(new T.BoxGeometry(0.32, 0.22, 0.48), armor, 0, -0.71, 0.06, leg);
      mesh(new T.BoxGeometry(0.28, 0.16, 0.08), armor, 0, -0.26, 0.17, leg);
      legs.push(leg);
    });
    // สะโพกและลำตัว
    mesh(new T.BoxGeometry(0.72, 0.2, 0.42), dark, 0, 0.88, 0, g);
    mesh(new T.BoxGeometry(0.2, 0.26, 0.1), armor, 0, 0.84, 0.2, g);
    var torso = mesh(new T.CylinderGeometry(0.56, 0.34, 0.78, 6), armor, 0, 1.36, 0, g);
    torso.rotation.y = Math.PI / 6;
    mesh(new T.BoxGeometry(0.5, 0.3, 0.1), dark, 0, 1.46, 0.36, g);
    spin.push([mesh(new T.OctahedronGeometry(0.11), glow, 0, 1.46, 0.43, g), 0, 2.2]);
    // คอและหัว
    mesh(new T.CylinderGeometry(0.12, 0.14, 0.14, 6), dark, 0, 1.8, 0, g);
    var head = new T.Group(); head.position.set(0, 2.14, 0); g.add(head);
    var helm = mesh(new T.IcosahedronGeometry(0.38, 1), armor, 0, 0, 0, head);
    helm.scale.set(1, 0.95, 1.02);
    mesh(new T.BoxGeometry(0.56, 0.13, 0.2), armorIdx === 2 ? steel : dark, 0, 0.02, 0.26, head);
    mesh(new T.BoxGeometry(0.46, 0.07, 0.2), glow, 0, 0.02, 0.28, head);
    mesh(new T.BoxGeometry(0.3, 0.14, 0.22), dark, 0, -0.22, 0.2, head);
    // ไหล่และแขน
    [-1, 1].forEach(function (s) {
      var pad = mesh(new T.IcosahedronGeometry(armorIdx === 2 ? 0.3 : 0.25, 0), armor, 0.68 * s, 1.68, 0, g);
      pad.scale.set(1.1, 0.8, 1.1);
      if (armorIdx === 1) {                                                            // Shadow: หนามไหล่
        var spike = mesh(new T.ConeGeometry(0.09, 0.42, 5), glow, 0.78 * s, 1.92, 0, g); spike.rotation.z = -0.5 * s;
      }
      if (armorIdx === 2) {                                                            // Royal: ปีกหลัง
        var wing = mesh(new T.BoxGeometry(0.08, 1.0, 0.36), steel, 0.5 * s, 1.75, -0.42, g);
        wing.rotation.z = -0.75 * s; wing.rotation.x = -0.25;
        mesh(new T.BoxGeometry(0.1, 0.5, 0.1), glow, 0, 0.1, 0.1, wing);
      }
      var arm = new T.Group(); arm.position.set(0.7 * s, 1.58, 0); g.add(arm);
      mesh(new T.BoxGeometry(0.2, 0.5, 0.22), dark, 0, -0.3, 0, arm);
      mesh(new T.BoxGeometry(0.24, 0.3, 0.26), armor, 0, -0.62, 0, arm);
      mesh(new T.IcosahedronGeometry(0.13, 0), dark, 0, -0.84, 0, arm);
      arm.rotation.z = 0.16 * s; arm.userData.base = 0;
      arms.push(arm);
    });
    // ผ้าคลุม
    var cape = mesh(new T.BoxGeometry(0.86, 1.15, 0.05), new T.MeshStandardMaterial({ color: p.cape, roughness: 0.8, flatShading: true }), 0, 1.12, -0.36, g);
    cape.rotation.x = 0.2;

    // อาวุธ (มือขวา)
    var weapon = buildWeapon(weaponIdx, { steel: steel, armor: armor, glow: glow });
    weapon.position.set(0, -0.84, 0.05); weapon.rotation.x = 0.5;
    arms[1].add(weapon); arms[1].userData.base = -0.42;
    (weapon.userData.spin || []).forEach(function (x) { spin.push(x); });

    // เครื่องประดับประจำคลาส
    if (c.key === "gfx") {
      mesh(new T.BoxGeometry(0.08, 0.3, 0.6), glow, 0, 0.36, -0.05, head);
      [0x6ff7ff, 0xffd23f, 0xff3d9a, 0x9b6bff].forEach(function (col, i) {
        var cube = mesh(new T.BoxGeometry(0.2, 0.2, 0.2), new T.MeshBasicMaterial({ color: col }), 0, 0, 0, orbit);
        var a = i * Math.PI / 2; cube.position.set(Math.cos(a) * 1.3, 1.2 + (i % 2) * 0.7, Math.sin(a) * 1.3);
        spin.push([cube, 1.5, 1.1]);
      });
    } else if (c.key === "data") {
      var hat = mesh(new T.ConeGeometry(0.44, 0.85, 6), armor, 0, 0.56, -0.06, head);
      hat.rotation.x = -0.18;
      mesh(new T.CylinderGeometry(0.6, 0.6, 0.05, 6), dark, 0, 0.2, 0, head);
      [0.35, 0.6, 0.9, 0.5].forEach(function (h, i) {
        mesh(new T.BoxGeometry(0.14, h, 0.14), glow, -1.5 + i * 0.2, 1.3 + h / 2, 0.2, orbit);
      });
      var halo = mesh(new T.TorusGeometry(1.25, 0.015, 6, 48), glow, 0, 1.2, 0, orbit);
      halo.rotation.x = Math.PI / 2.3;
    } else if (c.key === "infra") {
      [-1, 1].forEach(function (s) {
        mesh(new T.CylinderGeometry(0.02, 0.02, 0.5, 5), steel, 0.3 * s, 0.42, -0.05, head);
        mesh(new T.IcosahedronGeometry(0.06, 0), glow, 0.3 * s, 0.68, -0.05, head);
      });
      var shield = new T.Group(); shield.position.set(-0.2, -0.6, 0.2); arms[0].add(shield);
      var plate = mesh(new T.CylinderGeometry(0.52, 0.52, 0.08, 6), armor, 0, 0, 0, shield); plate.rotation.x = Math.PI / 2;
      var hex = mesh(new T.CylinderGeometry(0.2, 0.2, 0.1, 6), glow, 0, 0, 0.02, shield); hex.rotation.x = Math.PI / 2;
      arms[0].userData.base = -0.5;
      for (var i = 0; i < 3; i++) {
        var a = i * Math.PI * 2 / 3;
        var srv = mesh(new T.BoxGeometry(0.3, 0.12, 0.24), dark, Math.cos(a) * 1.35, 2.0 + i * 0.12, Math.sin(a) * 1.35, orbit);
        mesh(new T.BoxGeometry(0.22, 0.03, 0.26), glow, 0, 0, 0, srv);
      }
    } else {
      mesh(new T.CylinderGeometry(0.02, 0.02, 0.36, 5), steel, 0, 0.5, 0, head);
      mesh(new T.IcosahedronGeometry(0.07, 0), glow, 0, 0.72, 0, head);
      var r2 = mesh(new T.TorusGeometry(1.2, 0.02, 6, 48), glow, 0, 1.2, 0, orbit);
      r2.rotation.x = Math.PI / 2.2;
    }
    return { group: g, arms: arms, legs: legs, head: head, cape: cape, orbit: orbit, spin: spin, pal: p };
  }

  function mount(canvas, track) {
    if (!T) return false;
    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new T.Scene();
    var cam = new T.PerspectiveCamera(32, 1, 0.1, 50);
    cam.position.set(0, 2.2, 7.6); cam.lookAt(0, 1.45, 0);
    scene.add(new T.HemisphereLight(0xcfe3ff, 0x1a1030, 0.9));
    var key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(3, 5, 4); scene.add(key);
    var rim = new T.PointLight(0xffffff, 1.6, 12); rim.position.set(-3, 2.5, -3); scene.add(rim);

    // แท่นยืน
    var base = new T.Group(); scene.add(base);
    mesh(new T.CylinderGeometry(1.45, 1.6, 0.16, 32), new T.MeshStandardMaterial({ color: 0x141a2e, metalness: 0.7, roughness: 0.4 }), 0, -0.08, 0, base);
    var ringMat = new T.MeshBasicMaterial({ color: 0xffffff });
    var ring = mesh(new T.TorusGeometry(1.46, 0.03, 8, 64), ringMat, 0, 0.01, 0, base); ring.rotation.x = Math.PI / 2;
    var pulse = mesh(new T.TorusGeometry(1.0, 0.02, 8, 64), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), 0, 0.03, 0, base);
    pulse.rotation.x = Math.PI / 2;

    // อนุภาคตอน Level up
    var N = 90, pos = new Float32Array(N * 3), vel = [];
    for (var k = 0; k < N; k++) vel.push([0, 0, 0]);
    var pgeo = new T.BufferGeometry(); pgeo.setAttribute("position", new T.BufferAttribute(pos, 3));
    var pmat = new T.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0 });
    scene.add(new T.Points(pgeo, pmat));

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state = { renderer: renderer, scene: scene, cam: cam, hero: null, ringMat: ringMat, rim: rim, pulse: pulse,
      pgeo: pgeo, pmat: pmat, pos: pos, vel: vel, N: N, user: 0, reduce: reduce, canvas: canvas, track: track,
      t: 0, mode: "idle", m: 0, amp: 0, lean: 0, phase: 0, theta: 0, jump: -9, spinT: -9, pulseT: -9 };

    function resize() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize); resize();

    var dragX = null;
    canvas.addEventListener("pointerdown", function (e) { dragX = e.clientX; });
    window.addEventListener("pointermove", function (e) { if (dragX != null) { state.user += (e.clientX - dragX) * 0.012; dragX = e.clientX; } });
    window.addEventListener("pointerup", function () { dragX = null; });

    rebuild();
    var clock = new T.Clock(), st = state, R = 0.55;
    (function loop() {
      requestAnimationFrame(loop);
      var dt = Math.min(clock.getDelta(), 0.05); st.t += dt;
      var t = st.t, h = st.hero;
      if (canvas.clientWidth && canvas.width !== Math.round(canvas.clientWidth * renderer.getPixelRatio())) resize();
      if (h) {
        var moving = st.mode !== "idle", run = st.mode === "run", k = Math.min(1, dt * 6);
        st.m += ((moving ? 1 : 0) - st.m) * k;
        st.amp += ((moving ? (run ? 0.95 : 0.5) : 0) - st.amp) * k;
        st.lean += ((run ? 0.22 : 0) - st.lean) * k;
        if (moving) { var sp = run ? 2.3 : 1; st.phase += dt * 5.5 * sp; st.theta += dt * 0.9 * sp; }
        var sw = Math.sin(st.phase) * st.amp;
        h.legs[0].rotation.x = sw; h.legs[1].rotation.x = -sw;
        h.arms[0].rotation.x = h.arms[0].userData.base - sw * 0.8;
        h.arms[1].rotation.x = h.arms[1].userData.base + sw * 0.35;

        var jp = (t - st.jump) / 0.7, jumpY = jp >= 0 && jp < 1 ? Math.sin(jp * Math.PI) * 0.95 : 0;
        var spn = (t - st.spinT) / 0.8, twirl = 0;
        if (spn >= 0 && spn < 1) { var e = spn < 0.5 ? 2 * spn * spn : 1 - Math.pow(-2 * spn + 2, 2) / 2; twirl = e * Math.PI * 2; }
        var pp = (t - st.pulseT) / 1.1;
        if (pp >= 0 && pp < 1) { st.pulse.scale.setScalar(1 + pp * 1.6); st.pulse.material.opacity = 1 - pp; } else st.pulse.material.opacity = 0;

        h.group.position.set(Math.sin(st.theta) * R * st.m,
          Math.sin(t * 2) * 0.04 * (1 - st.m) + Math.abs(Math.sin(st.phase)) * 0.07 * st.amp + jumpY,
          Math.cos(st.theta) * R * st.m);
        var idleRot = Math.sin(t * 0.5) * 0.45 + st.user;
        h.group.rotation.y = idleRot * (1 - st.m) + (st.theta + Math.PI / 2) * st.m + twirl;
        h.group.rotation.x = st.lean;
        h.head.rotation.y = Math.sin(t * 0.9) * 0.15 * (1 - st.m);
        h.cape.rotation.x = 0.2 + Math.sin(t * 2.2) * 0.05 + st.amp * 0.35;
        h.orbit.rotation.y = t * 0.6;
        h.spin.forEach(function (s) { s[0].rotation.x = t * s[1]; s[0].rotation.y = t * s[2]; });
      }
      if (st.pmat.opacity > 0) {
        for (var i = 0; i < N; i++) {
          pos[i * 3] += vel[i][0]; pos[i * 3 + 1] += vel[i][1]; pos[i * 3 + 2] += vel[i][2]; vel[i][1] -= 0.0016;
        }
        pgeo.attributes.position.needsUpdate = true;
        st.pmat.opacity = Math.max(0, st.pmat.opacity - 0.009);
      }
      renderer.render(scene, cam);
    })();
    return true;
  }

  function currentWeapon() { var c = classOf(state.track); return gear.weapon == null ? DEFAULT_WEAPON[c.key] : gear.weapon; }

  function rebuild() {
    if (!state) return;
    var c = classOf(state.track);
    if (state.hero) {
      state.scene.remove(state.hero.group);
      state.hero.group.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    }
    state.hero = buildHero(c, currentWeapon(), gear.armor);
    state.hero.group.add(state.hero.orbit);
    state.scene.add(state.hero.group);
    var p = state.hero.pal;
    state.ringMat.color.setHex(p.accent); state.rim.color.setHex(gear.color != null ? COLORS[gear.color][1] : c.main);
    state.pulse.material.color.setHex(p.accent); state.pmat.color.setHex(c.accent);
    listeners.forEach(function (f) { f(); });
  }

  function setClass(track) { if (state) { state.track = track; rebuild(); } }
  function setWeapon(i) { gear.weapon = i; saveGear(); rebuild(); }
  function setArmor(i) { gear.armor = i; saveGear(); rebuild(); }
  function setColor(i) { gear.color = gear.color === i ? null : i; saveGear(); rebuild(); }   // กดสีเดิมซ้ำ = กลับเป็นสีประจำสาย

  function action(name) {
    if (!state) return;
    var st = state;
    if (name === "walk" || name === "run") {
      if (st.mode === name) {                       // กดซ้ำ = หยุด
        st.mode = "idle";
        var th = st.theta + Math.PI / 2; st.theta = Math.atan2(Math.sin(th), Math.cos(th)) - Math.PI / 2; st.user = 0;
      } else st.mode = name;
    } else if (name === "jump") { if (st.t - st.jump > 0.7) st.jump = st.t; }
    else if (name === "spin") { if (st.t - st.spinT > 0.8) st.spinT = st.t; }
    listeners.forEach(function (f) { f(); });
  }

  function levelUp() {
    if (!state || state.reduce) return;
    state.jump = state.spinT = state.pulseT = state.t;
    for (var i = 0; i < state.N; i++) {
      var a = Math.random() * Math.PI * 2, r = 0.01 + Math.random() * 0.03;
      state.pos[i * 3] = Math.cos(a) * 0.9; state.pos[i * 3 + 1] = 0.1; state.pos[i * 3 + 2] = Math.sin(a) * 0.9;
      state.vel[i] = [Math.cos(a) * r, 0.04 + Math.random() * 0.06, Math.sin(a) * r];
    }
    state.pmat.opacity = 1;
  }

  /* แผงควบคุม: ปุ่มบังคับ + เลือกอาวุธ/ชุดเกราะ */
  var listeners = [];
  function controls(root, onUse) {
    root.classList.add("pad");
    function btn(label, cls, fn) {
      var b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label;
      b.addEventListener("click", function () { fn(); if (onUse) onUse(); });
      return b;
    }
    function row(title) {
      var r = document.createElement("div"); r.className = "padrow";
      var s = document.createElement("span"); s.className = "padlabel"; s.textContent = title; r.appendChild(s);
      root.appendChild(r); return r;
    }
    var acts = [["walk", "🚶 เดิน"], ["run", "🏃 วิ่ง"], ["spin", "🌀 หมุน"], ["jump", "⤴ กระโดด"]], actBtns = {};
    var r1 = row("บังคับ");
    acts.forEach(function (a) { r1.appendChild(actBtns[a[0]] = btn(a[1], "act", function () { action(a[0]); })); });
    var r2 = row("อาวุธ"), wBtns = WEAPONS.map(function (n, i) { return r2.appendChild(btn(n, "chip", function () { setWeapon(i); })); });
    var r3 = row("ชุดเกราะ"), aBtns = ARMORS.map(function (n, i) { return r3.appendChild(btn(n, "chip", function () { setArmor(i); })); });
    var r4 = row("สี"); r4.classList.add("colors");
    var cBtns = COLORS.map(function (c, i) {
      var b = btn("", "swatch", function () { setColor(i); });
      b.setAttribute("aria-label", "สี" + c[0]); b.title = c[0];
      b.style.setProperty("background", "#" + ("00000" + c[1].toString(16)).slice(-6), "important");
      return r4.appendChild(b);
    });
    function refresh() {
      if (!state) return;
      ["walk", "run"].forEach(function (m) { actBtns[m].setAttribute("aria-pressed", state.mode === m); });
      var w = currentWeapon();
      wBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", i === w); });
      aBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", i === gear.armor); });
      cBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", i === gear.color); });
    }
    listeners.push(refresh); refresh();
  }

  window.Hero = { mount: mount, setClass: setClass, setWeapon: setWeapon, setArmor: setArmor, setColor: setColor, action: action, levelUp: levelUp, controls: controls, classOf: classOf };
})();
