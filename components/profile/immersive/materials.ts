// The solid layer occludes the inside of the model. The second pass scatters
// illuminated points across that same surface and releases them at the shoulders.
const common = /* glsl */ `
  uniform float day;
  uniform float phase;
  varying vec3 vColor;
  varying float vAlpha;
  float fade(vec3 p) {
    return smoothstep(-1.76, -0.65, p.y) * (1.0 - smoothstep(1.25, 2.32, abs(p.x)));
  }
  vec3 lightField(vec3 n) {
    float key = pow(max(0., dot(n, normalize(vec3(-.72,.62,.38)))), 2.);
    float rim = pow(1. - clamp(n.z, 0., 1.), 3.);
    float side = pow(max(0., dot(n, normalize(vec3(.8,.34,-.3)))), 1.6);
    vec3 ice = vec3(.24,1.,.91);
    vec3 blue = vec3(.18,.52,1.);
    return vec3(.022,.10,.18) + key * ice * .95 + side * blue
      + rim * mix(ice, blue, smoothstep(-.4,.8,n.x)) * 2.1;
  }
`;

export const surfaceVertex = common + /* glsl */ `
  varying vec3 local;
  void main(){
    local = position;
    vAlpha = fade(position);
    vColor = lightField(normalize(normalMatrix * normal));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`;

export const surfaceFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying vec3 local;
  uniform float day;
  void main() {
    float contour = pow(.5 + .5 * cos(local.y * 266. + local.z * 47.), 6.);
    vec3 night = vec3(.01,.04,.085) + vColor * (.32 + .19 * contour);
    vec3 daylight = vec3(.04,.21,.33) + vColor * (.52 + .17 * contour);
    gl_FragColor = vec4(mix(night, daylight, day), vAlpha);
  }
`;

export const dustVertex = common + /* glsl */ `
  uniform float pixels;
  attribute float seed;
  void main(){
    float detach = pow(seed, 8.);
    vec3 n = normalize(normalMatrix * normal);
    vec3 pos = position + normal * (.003 + detach * (.07 + .25 * (1. - fade(position))));
    vec4 view = modelViewMatrix * vec4(pos,1.);
    view.x += detach * (.4 + sin(seed * 236. + phase) * .28) * smoothstep(-.4,.8,view.x);
    view.y += detach * sin(2171. * seed + phase) * .12;
    float glint = .6 + .4 * sin(seed * 3911. + phase * 2.);
    vAlpha = fade(pos) * smoothstep(-.25,.1,n.z) * (.56 + glint * .58) * (1. - .55 * detach);
    vColor = lightField(n);
    gl_Position = projectionMatrix * view;
    gl_PointSize = pixels * (1.1 + 1.15 * glint + detach * 1.4);
  }
`;

export const dustFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main(){
    float dist = length(gl_PointCoord - .5);
    float core = 1. - smoothstep(.08, .49, dist);
    gl_FragColor = vec4(vColor, core * vAlpha);
  }
`;
