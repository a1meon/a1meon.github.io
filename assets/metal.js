import { BufferGeometry, Float32BufferAttribute, ShaderMaterial } from './lib/three.js';

// Each lamella is a shallow lenticular plate with a rounded outer lip.
// Concentric rings keep the rim reflection smooth even at grazing angles.
export function lamella() {
  const vertices = [],
    normals = [],
    indices = [];
  const slices = 56;
  const rings = [
    [0.002, 1.52, 0.0],
    [0.26, 1.49, 0.048],
    [0.56, 1.39, 0.112],
    [0.82, 1.22, 0.178],
    [0.958, 1.06, 0.24],
    [0.975, 1.0, 0.34],
    [0.987, 0.86, 0.58],
    [0.996, 0.58, 0.85],
    [1, 0, 1],
  ];
  rings.push(
    ...rings
      .slice(0, -1)
      .reverse()
      .map(([r, h, n]) => [r, -h, n]),
  );
  for (let j = 0; j < rings.length; j++) {
    const [r, h, n] = rings[j];
    for (let k = 0; k < slices; k++) {
      const a = (k * 2 * Math.PI) / slices,
        x = Math.cos(a),
        y = Math.sin(a);
      const f = Math.pow(Math.pow(Math.abs(x), 3.6) + Math.pow(Math.abs(y), 3.6), -1 / 3.6);
      vertices.push(f * r * x, f * r * y, h);
      const b = Math.atan2(y * Math.pow(Math.abs(y), 1.6), x * Math.pow(Math.abs(x), 1.6));
      normals.push(n * Math.cos(b), n * Math.sin(b), Math.sign(h) * Math.sqrt(1 - n * n));
      if (j > 0) {
        const i = j * slices + k,
          m = j * slices + ((k + 1) % slices);
        indices.push(i - slices, i, m, m, m - slices, i - slices);
      }
    }
  }
  indices.push(...Array.from({ length: slices - 2 }, (_, i) => [0, i + 1, i + 2]).flat());
  const last = (rings.length - 1) * slices;
  indices.push(
    ...Array.from({ length: slices - 2 }, (_, i) => [last, last + i + 2, last + i + 1]).flat(),
  );
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geo.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

export function metal() {
  return new ShaderMaterial({
    uniforms: {
      lime: { value: 1 },
      pigment: { value: 1 },
      loose: { value: 0 },
      steel: { value: 0 },
      coat: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal, vEye, vLocal;
      varying float vId;
      void main(){
        vec4 p = modelViewMatrix * instanceMatrix * vec4(position,1.);
        // The soft radius of the bevel is independent of plate thickness.
        mat3 basis = mat3(instanceMatrix);
        basis = mat3(normalize(basis[0]),normalize(basis[1]),normalize(basis[2]));
        vNormal=normalMatrix * basis * normal;
        vLocal=position;
        vEye=-p.xyz;
        vId=float(gl_InstanceID);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 vNormal, vEye, vLocal;
      varying float vId;
      uniform float pigment, loose, steel, coat, lime;


      float strip(float h, float x, float w, float f){
        return 1.-smoothstep(w,w+f,abs(h-x));
      }
      // A curved studio cyclorama, two strip lights, black flags and side gels.
      // Evaluate the reflection analytically, in display space.
      vec3 studio(vec3 d){
        float h=d.y+.23*d.x-.12*d.z;
        float a=d.x-.38*d.y;
        float c=.08+.49*smoothstep(-.12,.96,h);
        c+=.68*strip(h,.46,.069,.16);
        c+=.16*strip(h,.085,.015,.065);
        c-=.33*strip(h,-.11,.05,.13);
        c+=.66*strip(h,-.66,.104,.25);
        c+=.35*strip(h,-.43,.014,.053);
        c*=1.-.88*strip(a,-.53,.055,.15)*smoothstep(-.3,.3,d.z);
        c+=.92*strip(a,.68,.042,.12)*smoothstep(-.3,.18,d.z);
        c+=.26*strip(a,-.75,.06,.085)*(1.-smoothstep(.0,.5,h));
        c+=.85*strip(d.z,-.67,.025,.11)*smoothstep(-.28,.25,h);
        return max(vec3(.035),vec3(c)*vec3(.95,.975,1.));
      }
      void main(){
        vec3 V=normalize(vEye);
        vec3 N=normalize(vNormal);
        vec3 R=reflect(-V,N);
        float rim=pow(1.-abs(dot(N,V)),3.);
        float r=pow(pow(abs(vLocal.x),3.6)+pow(abs(vLocal.y),3.6),1./3.6);
        float ao=mix(.14,1.,smoothstep(.36,1.,r));
        ao=mix(ao,1.,loose*.72);
        vec3 mirror=studio(R);
        vec3 col=mirror*(.64+.36*ao)+vec3(.02,.027,.044);
        float ink=.894*smoothstep(-.32,.26, -R.y+.51*R.z+.16*N.y-.10);
        ink+=.34*(1.-ao);
        ink+=.08*sin(vId*.22);
        vec3 blue=vec3(.022,.157,1.);
        vec3 red=vec3(1.,.19,.018);
        vec3 tint=mix(blue,red,smoothstep(1.,2.,pigment));
        float chroma=abs(pigment-1.);
        col=mix(col,col*tint*1.3+tint*.085,chroma*clamp(ink,.0,1.));
        // A fluorescent softbox, reflected through the silver finish.
        float green=smoothstep(-.42,.31,-R.y+.48*R.z+.21*N.x);
        green=clamp(green+.26*(1.-ao)+.08*sin(vId*.21),0.,1.);
        vec3 gel=vec3(.51,1.,.16);
        vec3 silver=mirror*vec3(.96,.985,1.)+vec3(.018);
        vec3 neon=mix(silver, gel*(.12+mirror.g*.88),green);
        neon+=gel*.38*strip(R.z+.35*R.x,.25,.02,.17);
        col=mix(col,neon,lime);
        vec3 lacquer=tint*(.43+.37*N.y+.14*N.x)+.52*mirror;
        lacquer+=vec3(.08,.105,.117)*max(0.,N.y);
        col=mix(col,lacquer,coat*.81);
        col+=.23*rim;
        col=col/(1.+max(vec3(0.),col-.79)*.83);
        col*=ao*(1.-steel*.71);
        col+=.012*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);
        gl_FragColor=vec4(col,1.);
      }`,
  });
}
