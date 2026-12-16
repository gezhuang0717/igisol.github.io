/* Ground-state mass surface in keV. Static, model and browser-local sources share identical stencils. */
(function(host){
  'use strict';
  const P=host.ZGPhysics || (typeof require==='function' ? require('./physics.js') : null);
  const evaluatedAdapter=host.ZGAMEEvaluated || (typeof require==='function' ? require('./ame-evaluated.js') : null);
  // Coefficients of atomic ME(Z+dz,N+dn), in keV. Linear nucleon/electron terms cancel.
  // Three adjacent S2n values require five contiguous masses. M(N-1)
  // cancels exactly, including its uncertainty. Keep it as a continuity check.
  const curvature=[[0,-3,-.5],[0,-2,1],[0,0,-1],[0,1,.5]];
  const filters={
    D1nS1n:{kind:'gap',formula:'Sₙ(Z,N) − Sₙ(Z,N+1)',terms:[[0,-1,1],[0,0,-2],[0,1,1]]},
    D1pS1p:{kind:'gap',formula:'Sₚ(Z,N) − Sₚ(Z+1,N)',terms:[[-1,0,1],[0,0,-2],[1,0,1]]},
    D1nS2n:{kind:'slope',formula:'S₂ₙ(Z,N+1) − S₂ₙ(Z,N)',terms:[[0,-2,-1],[0,-1,1],[0,0,1],[0,1,-1]]},
    D1pS2p:{kind:'slope',formula:'S₂ₚ(Z+1,N) − S₂ₚ(Z,N)',terms:[[-2,0,-1],[-1,0,1],[0,0,1],[1,0,-1]]},
    D2pS2n:{kind:'pn',formula:'¼[S₂ₙ(Z,N) − S₂ₙ(Z−2,N)]',terms:[[0,0,-.25],[0,-2,.25],[-2,0,.25],[-2,-2,-.25]]},
    D1pS1n:{kind:'pn',formula:'Sₙ(Z,N) − Sₙ(Z−1,N)',terms:[[0,0,-1],[0,-1,1],[-1,0,1],[-1,-1,-1]]},
    D1pS2n:{kind:'pn',formula:'½[S₂ₙ(Z,N) − S₂ₙ(Z−1,N)]',terms:[[0,0,-.5],[0,-2,.5],[-1,0,.5],[-1,-2,-.5]]},
    D2pS1n:{kind:'pn',formula:'½[Sₙ(Z,N) − Sₙ(Z−2,N)]',terms:[[0,0,-.5],[0,-1,.5],[-2,0,.5],[-2,-1,-.5]]},
    Gplus:{kind:'third',formula:'δ₂ₙ(Z,N) − δ₂ₙ(Z,N+2)',terms:[[0,-2,1],[0,0,-3],[0,2,3],[0,4,-1]]},
    RN:{kind:'third',label:'R(N) · S₂ₙ local curvature',formula:'R(N) = S₂ₙ(Z,N) − ½[S₂ₙ(Z,N−1) + S₂ₙ(Z,N+1)]',terms:curvature},
    RN_OES:{kind:'third',label:'(−1)ᴺ R(N) · Odd–even staggering',formula:'(−1)ᴺ × [S₂ₙ(Z,N) − ½(S₂ₙ(Z,N−1) + S₂ₙ(Z,N+1))]',terms:curvature,neutronParity:true},
    Gsym:{kind:'fourth',formula:'½[2δ₂ₙ(Z,N) − δ₂ₙ(Z,N−2) − δ₂ₙ(Z,N+2)]',terms:[[0,-4,-.5],[0,-2,2],[0,0,-3],[0,2,2],[0,4,-.5]]},
  };
  function create(getter, constants, beta=()=>null, evaluated=null) {
    const comb=P.combine, memo=new Map();
  function derive(Z, N, s = "ame") {
    const k = s + ":" + (Z*1000+N); if (memo.has(k)) return memo.get(k);
    const {MEn,MEH,MEa}=constants; const get = getter(s), A = Z + N, m = get(Z, N);
    const BE = comb([Z, MEH], [N, MEn], [-1, m]);
    const out = {
      A, me: m, BE, BEA: BE && A > 0 ? comb([1/A,BE]) : null,
      sn: comb([1, get(Z, N - 1)], [1, MEn], [-1, m]), s2n: comb([1, get(Z, N - 2)], [2, MEn], [-1, m]),
      sp: comb([1, get(Z - 1, N)], [1, MEH], [-1, m]), s2p: comb([1, get(Z - 2, N)], [2, MEH], [-1, m]),
      qbm: comb([1, m], [-1, get(Z + 1, N - 1)]), qec: comb([1, m], [-1, get(Z - 1, N + 1)]), qa: comb([1, m], [-1, get(Z - 2, N - 2)], [-1, MEa]),
    };
    // Neutral atomic masses: electron rest energies are required only for
    // positron-emission thresholds. Q2EC is the total atomic energy allowance,
    // not a shell-specific neutrino energy or a claim that a decay is observed.
    const electron=P.constant(P.C.electronU*P.C.uKeV);
    out.q2bm=comb([1,m],[-1,get(Z+2,N-2)]);
    out.q2ec=comb([1,m],[-1,get(Z-2,N+2)]);
    out.qecbp=comb([1,out.q2ec],[-2,electron]);
    out.q2bp=comb([1,out.q2ec],[-4,electron]);
    out.q4bm=comb([1,m],[-1,get(Z+4,N-4)]);
    out.qep=comb([1,m],[-1,get(Z-2,N+1)],[-1,MEH]);
    out.qbmn=comb([1,m],[-1,get(Z+1,N-2)],[-1,MEn]);
    // Target(d,alpha), target(p,alpha), target(n,alpha); particle masses
    // always use the experimental atomic constants, including for models.
    const MEd=constants.MEd || getter('ame')(1,1);
    out.qda=comb([1,m],[1,MEd],[-1,get(Z-1,N-1)],[-1,MEa]);
    out.qpa=comb([1,m],[1,MEH],[-1,get(Z-1,N-2)],[-1,MEa]);
    out.qna=comb([1,m],[1,MEn],[-1,get(Z-2,N-1)],[-1,MEa]);
    /* two-neutron shell gap δ2n = S2n(Z,N) − S2n(Z,N+2) */
    out.d2n = comb([1, get(Z, N - 2)], [-2, m], [1, get(Z, N + 2)]);   /* = ME(N−2) − 2·ME(N) + ME(N+2) */
    /* Mass-excess odd–even indicators; no absolute-value clamp. */
    out.d3n = P.pairingIndicator(get, Z, N, "N", 3);
    out.d3p = P.pairingIndicator(get, Z, N, "Z", 3);
    out.d5n = P.pairingIndicator(get, Z, N, "N", 5);
    out.d5p = P.pairingIndicator(get, Z, N, "Z", 5);
    out.d2p = comb([1, get(Z - 2, N)], [-2, m], [1, get(Z + 2, N)]);   /* δ2p = S2p(Z) − S2p(Z+2) */
    for(const [name,{terms,neutronParity}] of Object.entries(filters)){
      if(terms===curvature&&!Number.isFinite(get(Z,N-1)?.v)){out[name]=null;continue;}
      const sign=neutronParity && N%2!==0 ? -1 : 1;
      out[name]=comb(...terms.map(([dz,dn,c])=>[sign*c,get(Z+dz,N+dn)]));
    }
    /* proton–neutron interaction δVpn (Zhang et al. 1989; Cakirli & Casten 2005) from binding energies B = Z·ME(¹H) + N·ME(n) − ME */
    const B = (z, n) => comb([z, MEH], [n, MEn], [-1, get(z, n)]);
    const ze = Z % 2 === 0, ne = N % 2 === 0;
    out.vpn = ze && ne ? comb([0.25, B(Z, N)], [-0.25, B(Z, N - 2)], [-0.25, B(Z - 2, N)], [0.25, B(Z - 2, N - 2)])
      : !ze && !ne ? comb([1, B(Z, N)], [-1, B(Z, N - 1)], [-1, B(Z - 1, N)], [1, B(Z - 1, N - 1)])
      : ze ? comb([0.5, B(Z, N)], [-0.5, B(Z, N - 1)], [-0.5, B(Z - 2, N)], [0.5, B(Z - 2, N - 1)])
      : comb([0.5, B(Z, N)], [-0.5, B(Z, N - 2)], [-0.5, B(Z - 1, N)], [0.5, B(Z - 1, N - 2)]);
    out.beta2 = beta(s,Z,N);   /* β2 × 1000 */
    /* Wigner-energy indicator: W = δVpn(N) − ½[δVpn(N+2) + δVpn(N−2)]; peaks at N = Z.
       Lazy getter: neighbours only need their δVpn, so there is no recursion chain. */
    let wig;
    Object.defineProperty(out, "wig", { get() {
      if (wig !== undefined) return wig;
      const vp = derive(Z, N + 2, s).vpn, vm = derive(Z, N - 2, s).vpn;
      return (wig = out.vpn && vp && vm ? comb([1, out.vpn], [-0.5, vp], [-0.5, vm]) : null);
    } });
    // Published AME energies carry evaluated uncertainties (mass correlations
    // included). Never replace those by quadrature of rounded marginal errors.
    // New input/model surfaces retain recalculation and its explicit diagonal
    // approximation. Stencils above use primitive masses, not reaction errors.
    if(s==='ame' && evaluated){
      for(const name of quantities){
        const tab=evaluated(Z,N,name);
        if(tab) out[name]=evaluatedAdapter.apply(out[name],tab);
      }
    }
    memo.set(k, out); return out;
  }

    return {derive, clear:()=>memo.clear()};
  }
  const quantities=['me','BE','BEA','sn','s2n','sp','s2p','qbm','qec','qa','q2bm','q2ec','qecbp','q2bp','q4bm','qep','qbmn','qda','qpa','qna','d2n','d2p','d3n','d3p','d5n','d5p','vpn','wig',...Object.keys(filters)];
  function changes(centres,active,derive,affected){
    const masses=[...active.values()].filter(x=>!x.state.source_state_index),out=[];
    // Q4beta extends to ΔZ=4; Wigner/fourth differences to ΔN=4.
    for(const r of centres){const [z,n]=r;if(!masses.some(m=>Math.abs(z-m.state.Z)<=4&&Math.abs(n-m.state.N)<=4))continue;
      const a=derive(z,n,'ame'),b=derive(z,n,'hybrid');
      for(const quantity of quantities){const value=b[quantity];if(!value||!affected(value))continue;const reference=a[quantity];out.push({r,quantity,unit:quantity==='BEA'?'keV/nucleon':'keV',before:reference,after:value,delta:reference?P.combine([1,value],[-1,reference]):null});}
    }return out;
  }
  // A finite source-table edge is not evidence of a separation-energy boundary.
  // Return the last positive sample only if its immediate neighbour brackets zero.
  function dripBoundary(samples){
    let last=null;
    for(const [index,value]of samples){
      if(Number.isInteger(index)&&Number.isFinite(value)&&value>0&&(last==null||index>last))last=index;
    }
    if(last==null)return null;
    const next=samples.find(([index])=>index===last+1);
    return next&&Number.isFinite(next[1])&&next[1]<=0?last:null;
  }
  const api={create,quantities,changes,dripBoundary,filters};
  host.ZGMassSurface=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
