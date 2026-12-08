// Procedural shaders. No textures are fetched.

export const backdropVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const backdropFragment = /* glsl */ `
precision highp float;
uniform vec3 uCenter;
uniform vec3 uEdge;
varying vec2 vUv;
void main() {
  float d = length(vUv - vec2(0.5));
  vec3 color = mix(uCenter, uEdge, smoothstep(0.05, 0.82, d));
  gl_FragColor = vec4(color, 1.0);
}
`;

export const fresnelVertex = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const fresnelFragment = /* glsl */ `
precision highp float;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vec3 normalW = normalize(vNormalW);
  vec3 viewDir = normalize(cameraPosition - vWorld);
  float fresnel = pow(1.0 - max(dot(normalW, viewDir), 0.0), 2.5);
  vec3 violet = vec3(0.431, 0.337, 0.812);
  vec3 peach = vec3(1.0, 0.541, 0.396);
  vec3 color = mix(violet, peach, fresnel);
  gl_FragColor = vec4(color, fresnel * 0.9);
}
`;
