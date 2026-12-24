/* TheDayZero · the walking figure.
   One jointed silhouette drawn from a pose (angles in degrees: 0 = straight down, + = forwards).
   Used live by assets/tdz-walk.js and by tools/site/scenes.js, which draws the still scenes. */
(function(root){
  'use strict';
  var R = Math.PI / 180;
  function at(p, a, l){ return [p[0] + Math.sin(a * R) * l, p[1] + Math.cos(a * R) * l]; }
  function f(n){ return Math.round(n * 10) / 10; }
  // a tapered limb between two round joints
  function limb(a, b, ra, rb){
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
    return 'M' + f(a[0] + nx * ra) + ' ' + f(a[1] + ny * ra) +
      'L' + f(b[0] + nx * rb) + ' ' + f(b[1] + ny * rb) + 'A' + rb + ' ' + rb + ' 0 1 0 ' + f(b[0] - nx * rb) + ' ' + f(b[1] - ny * rb) +
      'L' + f(a[0] - nx * ra) + ' ' + f(a[1] - ny * ra) + 'A' + ra + ' ' + ra + ' 0 1 0 ' + f(a[0] + nx * ra) + ' ' + f(a[1] + ny * ra) + 'Z';
  }
  function leg(hip, a, k, foot){
    var knee = at(hip, a, 43), ank = at(knee, a - k, 42), toe = at(ank, a - k + (foot == null ? 84 : foot), 13), heel = at(ank, a - k - 60, 3);
    return limb(hip, knee, 9.6, 6.6) + limb(knee, ank, 6.6, 4) + limb(heel, toe, 4.2, 2.8);
  }
  function arm(sh, a, e){
    var el = at(sh, a, 29), ha = at(el, a + e, 27);
    return limb(sh, el, 6, 4.6) + limb(el, ha, 4.6, 3.2) + limb(ha, at(ha, a + e, 5), 3.8, 3);
  }
  // hip joint sits at 0,0. Standing height is about 172 units; feet touch y = 89.
  function man(p){
    var lean = p.lean || 0, up = 180 - lean, waist = at([0, 0], up, 20), chest = at([0, 0], up, 47), sh = at([0, 0], up, 52);
    var neck = at(sh, up - (p.nod || 0) * .5, 13), head = at(neck, up - (p.nod || 0), 12);
    var h = 180 - up + (p.nod || 0); // head tilt
    var d = leg([-1, 0], p.legB, p.kneeB, p.footB) + leg([1, 0], p.legF, p.kneeF, p.footF) +
      limb([0, -2], waist, 11, 10) + limb(waist, chest, 10, 13.2) + limb(chest, sh, 12.6, 8.5) + limb(sh, neck, 5.4, 5) +
      arm(sh, p.armB, p.elbowB) + arm(sh, p.armF, p.elbowF);
    var ca = Math.cos(h * R), sa = Math.sin(h * R);
    function hp(x, y){ return f(head[0] + x * ca - y * sa) + ' ' + f(head[1] + x * sa + y * ca); }
    // head in profile: brow, nose, chin, nape, hair
    // (drawn anticlockwise, like the limbs, so overlaps stay solid under the nonzero fill rule)
    d += 'M' + hp(-9.5, 5) + 'L' + hp(-5, 12) + 'L' + hp(1, 10) + 'C' + hp(5, 11.6) + ' ' + hp(10, 10.5) + ' ' + hp(10.2, 6) + 'L' + hp(10, 2.4) + 'L' + hp(12.6, .8) + 'L' + hp(9.6, -5) +
      'C' + hp(11.2, -10.5) + ' ' + hp(8.5, -15.6) + ' ' + hp(1, -15.5) + 'C' + hp(-10.5, -15.5) + ' ' + hp(-13.5, -4) + ' ' + hp(-9.5, 5) + 'Z';
    return d;
  }
  // walk cycle: t in radians. Returns the pose and how far to lift the hip so the lower foot stays on the ground.
  function walk(t){
    var s = Math.sin(t), c = Math.cos(t);
    var p = { lean:5, nod:-2, legF:27 * s, kneeF:8 + 34 * Math.max(0, c), legB:-27 * s, kneeB:8 + 34 * Math.max(0, -c),
      armF:-24 * s, elbowF:16 + 10 * Math.max(0, -s), armB:24 * s, elbowB:16 + 10 * Math.max(0, s) };
    return p;
  }
  function footY(p){
    function y(a, k){ return Math.cos(a * R) * 43 + Math.cos((a - k) * R) * 42 + 4; }
    return Math.max(y(p.legF, p.kneeF), y(p.legB, p.kneeB));
  }
  var POSE = {
    stand:{ lean:0, legF:3, kneeF:1, legB:-3, kneeB:1, armF:5, elbowF:7, armB:-4, elbowB:9 },
    sit:{ lean:7, nod:9, legF:86, kneeF:84, legB:80, kneeB:92, armF:40, elbowF:42, armB:34, elbowB:47 },
    think:{ lean:15, nod:4, legF:88, kneeF:80, legB:82, kneeB:96, armF:28, elbowF:118, armB:30, elbowB:36 },
    wave:{ lean:0, nod:-6, legF:5, kneeF:2, legB:-5, kneeB:1, armF:156, elbowF:12, armB:-6, elbowB:10 },
    cheer:{ lean:-3, nod:-8, legF:8, kneeF:3, legB:-9, kneeB:2, armF:150, elbowF:16, armB:166, elbowB:8 },
    phone:{ lean:2, nod:12, legF:4, kneeF:1, legB:-4, kneeB:3, armF:26, elbowF:96, armB:-3, elbowB:10 },
    climb:{ lean:9, nod:-6, legF:62, kneeF:70, legB:4, kneeB:8, armF:142, elbowF:18, armB:104, elbowB:34 },
    point:{ lean:-1, nod:0, legF:5, kneeF:2, legB:-5, kneeB:1, armF:98, elbowF:2, armB:-5, elbowB:12 }
  };
  var api = { man:man, walk:walk, footY:footY, POSE:POSE, limb:limb };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TDZFigure = api;
})(this);
