 // small helper: gcd and fraction formatting
    function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a}
    function simplifyFrac(n,d){if(d===0) return [n,d]; if(d<0){n=-n;d=-d;} const g=gcd(n,d); return [n/g,d/g]}
    function fmtFrac(n,d){if(d===1) return String(n); if(n===0) return '0'; const s=(n<0)?'-':''; n=Math.abs(n); const [nn,dd]=simplifyFrac(n,d); if(nn>dd && nn%dd!==0){ const whole=Math.floor(nn/dd); const rem=nn%dd; return s+whole+" "+rem+"/"+dd;} return s+nn+"/"+dd }
    function toFractionStr(x){ // convert decimal to fraction (limited precision)
      if(Number.isInteger(x)) return String(x);
      const precision=1e-9; let sign = x<0?-1:1; x=Math.abs(x);
      let bestN=1,bestD=1,bestErr=Math.abs(x-1);
      for(let d=1; d<=200; d++){ const n=Math.round(x*d); const err=Math.abs(x - n/d); if(err<bestErr){bestErr=err;bestN=n;bestD=d;} if(bestErr<precision) break}
      if(bestD===1) return (sign*bestN).toString(); return (sign<0?'-':'')+bestN+"/"+bestD;
    }

    function formatTerm(coef, variable){
      if(coef===0) return '';
      const s=(Math.abs(coef)===1? (coef===1? '': '-') : String(coef))
      return s + variable
    }

    function clearOutput(){document.getElementById('eliminationSteps').innerHTML='';document.getElementById('substitutionSteps').innerHTML='';document.getElementById('comparisonSteps').innerHTML='';document.getElementById('resultArea').textContent='No solution yet — enter coefficients and press Solve.'}

    function appendSteps(containerId, lines){const c=document.getElementById(containerId); c.innerHTML=''; lines.forEach(l=>{ const div=document.createElement('div'); div.className='step'; div.innerHTML=l; c.appendChild(div); })}

    function solve(){
      const a1=Number(document.getElementById('a1').value)||0;
      const b1=Number(document.getElementById('b1').value)||0;
      const c1=Number(document.getElementById('c1').value)||0;
      const a2=Number(document.getElementById('a2').value)||0;
      const b2=Number(document.getElementById('b2').value)||0;
      const c2=Number(document.getElementById('c2').value)||0;

      // detect special cases via determinant
      const det = a1*b2 - a2*b1;
      const resultArea=document.getElementById('resultArea');

      // store steps
      const elimSteps=[];
      const substSteps=[];
      const compSteps=[];

      // Build human-friendly equation strings
      const eqStr1 = `${a1}x ${b1>=0?'+ ':'- '}${Math.abs(b1)}y = ${c1}`;
      const eqStr2 = `${a2}x ${b2>=0?'+ ':'- '}${Math.abs(b2)}y = ${c2}`;

      // Result detection
      if(det===0){
        // either infinite or none. Check if ratios equal
        const same = (a1*b2 === a2*b1) && (a1*c2 === a2*c1) && (b1*c2 === b2*c1);
        if(same){ resultArea.textContent = 'Infinite solutions (the two equations are dependent / the same line).' }
        else{ resultArea.textContent = 'No solution (the equations are parallel).' }
      } else {
        // unique solution — compute using Cramer's rule then show steps for each method
        const Dx = c1*b2 - c2*b1;
        const Dy = a1*c2 - a2*c1;
        const x = Dx / det;
        const y = Dy / det;
        resultArea.innerHTML = `Solution: x = <strong>${toFractionStr(Dx)}/${toFractionStr(det)} = ${Number.isInteger(x)?x:parseFloat(x.toFixed(6))}</strong>, y = <strong>${toFractionStr(Dy)}/${toFractionStr(det)} = ${Number.isInteger(y)?y:parseFloat(y.toFixed(6))}</strong>`;

        // --- Elimination ---
        // Goal: make coefficients of y equal (or x) then subtract
        elimSteps.push(`Equations:\n1) ${eqStr1}<br>2) ${eqStr2}`);
        // Choose to eliminate y (unless b1 and b2 are zero) else eliminate x
        if(b1!==0 || b2!==0){
          const l = Math.abs(b1*b2)/gcd(b1,b2); // lcm of |b1| and |b2|.
          const m1 = l/Math.abs(b1); const m2 = l/Math.abs(b2);
          const sign1 = (b1<0)?-1:1; const sign2=(b2<0)?-1:1;
          const mult1 = m1*sign1; const mult2 = m2*sign2;
          elimSteps.push(`LCM of |b1| and |b2| is ${l}. Multiply eq1 by ${mult1} and eq2 by ${mult2} to make y-coefficients equal (in magnitude).`);
          const A1 = a1*mult1, B1=b1*mult1, C1=c1*mult1;
          const A2 = a2*mult2, B2=b2*mult2, C2=c2*mult2;
          elimSteps.push(`After multiplying:\n${A1}x ${B1>=0?'+ ':'- '}${Math.abs(B1)}y = ${C1}<br>${A2}x ${B2>=0?'+ ':'- '}${Math.abs(B2)}y = ${C2}`);
          // subtract eq2 - eq1 to eliminate y
          const subX = A2 - A1; const subC = C2 - C1;
          elimSteps.push(`Subtract the two equations to eliminate y:\n(${A2}x - ${A1}x) = ${C2} - ${C1} => ${subX}x = ${subC}`);
          const xFrac = simplifyFrac(subC, subX);
          elimSteps.push(`So x = ${xFrac[0]}/${xFrac[1]} = ${Number.isFinite(subC/subX)?parseFloat((subC/subX).toFixed(6)): 'undefined'}`);
          // find y by plugging x back
          const yNum = c1 - a1*(subC/subX);
          const yVal = yNum / b1;
          const yFrac = simplifyFrac(c1*subX - a1*subC, b1*subX);
          elimSteps.push(`Plug x back into eq1: ${a1}*(${xFrac[0]}/${xFrac[1]}) + ${b1}y = ${c1} => y = ${yFrac[0]}/${yFrac[1]} = ${Number.isFinite(yVal)?parseFloat(yVal.toFixed(6)):'undefined'}`);
        } else {
          // eliminate x
          const l = Math.abs(a1*a2)/gcd(a1,a2);
          const m1 = l/Math.abs(a1); const m2 = l/Math.abs(a2);
          const sign1 = (a1<0)?-1:1; const sign2=(a2<0)?-1:1;
          const mult1 = m1*sign1; const mult2 = m2*sign2;
          elimSteps.push(`Both y coefficients are zero. Eliminate x instead. Multiply eq1 by ${mult1} and eq2 by ${mult2}.`);
          const A1 = a1*mult1, B1=b1*mult1, C1=c1*mult1;
          const A2 = a2*mult2, B2=b2*mult2, C2=c2*mult2;
          elimSteps.push(`After multiplying:\n${A1}x ${B1>=0?'+ ':'- '}${Math.abs(B1)}y = ${C1}<br>${A2}x ${B2>=0?'+ ':'- '}${Math.abs(B2)}y = ${C2}`);
          const subY = B2 - B1; const subC = C2 - C1;
          elimSteps.push(`Subtract to eliminate x: (${B2}y - ${B1}y) = ${C2} - ${C1} => ${subY}y = ${subC}`);
          const yFrac = simplifyFrac(subC, subY);
          elimSteps.push(`So y = ${yFrac[0]}/${yFrac[1]} = ${Number.isFinite(subC/subY)?parseFloat((subC/subY).toFixed(6)):'undefined'}`);
          const xFrac = simplifyFrac(c1*subY - b1*subC, a1*subY);
          elimSteps.push(`Then plug back to find x: x = ${xFrac[0]}/${xFrac[1]} = ${Number.isFinite((c1*subY - b1*subC)/(a1*subY))?parseFloat(((c1*subY - b1*subC)/(a1*subY)).toFixed(6)):'undefined'}`);
        }

        // --- Substitution ---
        substSteps.push(`Equations:\n1) ${eqStr1}<br>2) ${eqStr2}`);
        // Solve eq2 for y (if b2!=0) else solve for x
        if(b2!==0){
          substSteps.push(`Solve eq2 for y: ${b2}y = ${c2} - ${a2}x => y = (${c2} - ${a2}x)/${b2}`);
          substSteps.push(`Substitute into eq1: ${a1}x + ${b1}*(${c2} - ${a2}x)/${b2} = ${c1}`);
          // compute symbolic numerator
          const leftNum = a1*b2*xStrPlaceholder(); // we will compute numerically steps instead
          // do algebra
          const numeratorA = a1*b2 - b1*a2; // coefficient of x after clearing denominators
          const numeratorC = c1*b2 - b1*c2; // constant term after clearing
          substSteps.push(`Multiply both sides by ${b2}: ${a1*b2}x + ${b1}(${c2} - ${a2}x) = ${c1*b2}`);
          substSteps.push(`Collect x terms: (${a1*b2} - ${b1*a2})x = ${c1*b2} - ${b1*c2}`);
          substSteps.push(`So x = (${c1*b2} - ${b1*c2}) / (${a1*b2} - ${b1*a2}) = ${toFractionStr(Dx)}/${toFractionStr(det)} = ${Number.isFinite(x)?parseFloat(x.toFixed(6)):'undefined'}`);
          substSteps.push(`Then y = (${c2} - ${a2}*x)/${b2} => substitute x to get y = ${toFractionStr(Dy)}/${toFractionStr(det)} = ${Number.isFinite(y)?parseFloat(y.toFixed(6)):'undefined'}`);
        } else if(a2!==0){
          substSteps.push(`b2 = 0, so solve eq2 for x: ${a2}x = ${c2} => x = ${c2}/${a2}`);
          substSteps.push(`Plug into eq1 to find y: ${a1}*(${c2}/${a2}) + ${b1}y = ${c1} => y = (${c1} - ${a1*(c2/a2)})/${b1}`);
          substSteps.push(`Compute values: x = ${c2}/${a2} = ${Number.isFinite(c2/a2)?parseFloat((c2/a2).toFixed(6)):'undefined'}, y = ${Number.isFinite((c1 - a1*(c2/a2))/b1)?parseFloat(((c1 - a1*(c2/a2))/b1).toFixed(6)):'undefined'}`);
        } else {
          substSteps.push(`Equation 2 is degenerate (0x + 0y = ${c2}). Substitution not possible in the usual way.`);
        }

        // --- Comparison ---
        compSteps.push(`Equations:\n1) ${eqStr1}<br>2) ${eqStr2}`);
        // Solve both for y (if possible)
        let expr1='', expr2='';
        if(b1!==0){ expr1 = `y = (${c1} - ${a1}x)/${b1}`; compSteps.push(`Solve eq1 for y: ${expr1}`); } else { compSteps.push(`Cannot solve eq1 for y (b1 = 0).`); }
        if(b2!==0){ expr2 = `y = (${c2} - ${a2}x)/${b2}`; compSteps.push(`Solve eq2 for y: ${expr2}`); } else { compSteps.push(`Cannot solve eq2 for y (b2 = 0).`); }
        if(b1!==0 && b2!==0){
          compSteps.push(`Comparison: set the two expressions equal: (${c1} - ${a1}x)/${b1} = (${c2} - ${a2}x)/${b2}`);
          compSteps.push(`Cross-multiply: (${c1} - ${a1}x)${b2} = (${c2} - ${a2}x)${b1}`);
          compSteps.push(`Expand and collect x: (${c1*b2} - ${a1*b2}x) = (${c2*b1} - ${a2*b1}x) => (${ - a1*b2 + a2*b1 })x = ${c2*b1 - c1*b2}`);
          compSteps.push(`So x = (${c2*b1 - c1*b2}) / (${ - a1*b2 + a2*b1 }) = ${toFractionStr(Dx)}/${toFractionStr(det)} = ${Number.isFinite(x)?parseFloat(x.toFixed(6)):'undefined'}`);
          compSteps.push(`Then substitute back to get y = ${toFractionStr(Dy)}/${toFractionStr(det)} = ${Number.isFinite(y)?parseFloat(y.toFixed(6)):'undefined'}`);
        }

        // render steps
        appendSteps('eliminationSteps', elimSteps);
        appendSteps('substitutionSteps', substSteps);
        appendSteps('comparisonSteps', compSteps);
      }
    }

    // small placeholder to avoid lint issues
    function xStrPlaceholder(){return 'x'}

    document.getElementById('solveBtn').addEventListener('click', solve);
    document.getElementById('swapBtn').addEventListener('click', ()=>{
      // swap eq1 and eq2
      const a1=document.getElementById('a1').value, b1=document.getElementById('b1').value, c1=document.getElementById('c1').value;
      const a2=document.getElementById('a2').value, b2=document.getElementById('b2').value, c2=document.getElementById('c2').value;
      document.getElementById('a1').value=a2; document.getElementById('b1').value=b2; document.getElementById('c1').value=c2;
      document.getElementById('a2').value=a1; document.getElementById('b2').value=b1; document.getElementById('c2').value=c1;
      clearOutput();
    });
    document.getElementById('clearBtn').addEventListener('click', ()=>{ document.getElementById('a1').value=2; document.getElementById('b1').value=3; document.getElementById('c1').value=13;
      document.getElementById('a2').value=3; document.getElementById('b2').value=-1; document.getElementById('c2').value=5;
      clearOutput();
    });

    // initial clear
    clearOutput();