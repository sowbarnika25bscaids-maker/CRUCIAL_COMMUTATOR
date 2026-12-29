export class LogoRenderer {
  private rotation = 0;

  update(dt: number): void {
    this.rotation += dt * 0.65;
  }

  render(ctx: CanvasRenderingContext2D, centerX: number, centerY: number): void {
    ctx.save();
    ctx.translate(centerX, centerY);

    // Outer molten halo
    const halo = ctx.createRadialGradient(0, -18, 10, 0, -18, 110);
    halo.addColorStop(0, 'rgba(255, 130, 30, 0.35)');
    halo.addColorStop(0.6, 'rgba(255, 70, 10, 0.12)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -18, 110, 0, Math.PI * 2);
    ctx.fill();

    // Rotating commutator gear emblem
    ctx.save();
    ctx.translate(0, -54);
    ctx.rotate(this.rotation);

    const teeth = 12;
    const outerR = 38;
    const innerR = 30;
    ctx.fillStyle = '#2b313c';
    ctx.strokeStyle = '#ff8c2a';
    ctx.lineWidth = 2;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.85) / teeth) * Math.PI * 2;
      if (i === 0) {
        ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      } else {
        ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      }
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Molten core inside gear
    const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    coreGrad.addColorStop(0, '#fff3b0');
    coreGrad.addColorStop(0.5, '#ff8811');
    coreGrad.addColorStop(1, '#9e2a00');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Game Title: CRUCIAL COMMUTATOR
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const titleGrad = ctx.createLinearGradient(0, 4, 0, 52);
    titleGrad.addColorStop(0, '#ffffff');
    titleGrad.addColorStop(0.45, '#d0d7de');
    titleGrad.addColorStop(0.55, '#8b949e');
    titleGrad.addColorStop(1, '#ff9e3d');

    ctx.font = '900 44px "Segoe UI", system-ui, sans-serif';
    ctx.shadowColor = 'rgba(255, 100, 20, 0.55)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = titleGrad;
    ctx.fillText('CRUCIAL COMMUTATOR', 0, 26);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 160, 60, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeText('CRUCIAL COMMUTATOR', 0, 26);

    ctx.restore();
  }
}
