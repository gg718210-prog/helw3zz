function createSalonAnimation(canvas, start, finish, plate) {
  const ctx = canvas.getContext("2d");
  // Coordinates follow the artist's 1024 × 1536 drawing.
  const iron = new Path2D("M337 496 Q366 488 396 478 L435 466 Q442 462 453 466 L515 472 Q535 477 551 500 L675 506 Q690 510 684 535 L677 548 L571 537 L539 540 Q532 550 520 545 Q499 546 483 540 L463 529 L448 524 L430 518 L402 538 L405 555 L350 565 L334 554 Z");
  const comb = new Path2D("M256 539 Q284 532 312 550 L405 588 L439 603 Q461 611 480 596 L502 588 Q529 586 553 601 L567 612 L624 588 L630 606 L575 628 Q568 639 558 629 L552 627 Q543 654 529 652 L522 648 Q515 660 505 653 L492 649 L474 652 L432 650 L399 644 L378 669 L322 644 L274 610 Q253 583 250 563 Z");
  const hair = new Path2D("M550 795 Q536 673 579 538 Q626 410 709 371 Q834 330 850 480 Q869 578 809 654 Q783 770 701 837 Q609 840 550 795 Z");
  function smooth(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }
  function layer(source, mask) {
    ctx.save();
    ctx.clip(mask);
    ctx.drawImage(source, 0, 0, 1024, 1536);
    ctx.restore();
  }
  function arm(mask, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.translate(-x, -y);
    layer(start, mask);
    ctx.restore();
  }
  const clean = new Path2D();
  clean.addPath(iron);
  clean.addPath(comb);
  const texture = document.createElement("canvas");
  texture.width = 1024;
  texture.height = 1536;
  const hairCtx = texture.getContext("2d");
  hairCtx.drawImage(finish, 0, 0, 1024, 1536);
  hairCtx.save();
  hairCtx.clip(clean);
  hairCtx.drawImage(plate, 0, 0, 1024, 1536);
  hairCtx.restore();

  return progress => {
    ctx.setTransform(canvas.width / 1024, 0, 0, canvas.height / 1536, 0, 0);
    ctx.drawImage(plate, 0, 0, 1024, 1536);
    const stroke = smooth((progress - .07) / .81);
    ctx.save();
    ctx.clip(hair);
    const edge = 338 + 545 * stroke;
    const feather = 38;
    ctx.drawImage(texture, 0, 0, 1024, edge - feather, 0, 0, 1024, edge - feather);
    for (let y = edge - feather; y < edge; y += 2) {
      ctx.globalAlpha = (edge - y) / feather;
      ctx.drawImage(texture, 0, y, 1024, 2, 0, y, 1024, 2);
    }
    ctx.restore();

    const angle = stroke * .57;
    const hingeX = 348 + 102 * Math.cos(angle) + 22 * Math.sin(angle);
    const hingeY = 536 + 102 * Math.sin(angle) - 22 * Math.cos(angle);
    ctx.beginPath();
    ctx.moveTo(hingeX, hingeY);
    ctx.bezierCurveTo(hingeX - 40, hingeY + 16, 402, 714, 366, 760);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#392624";
    ctx.stroke();
    arm(iron, 348, 536, angle);
    arm(comb, 275, 566, .43 * smooth((progress - .025) / .81));
  };
}
