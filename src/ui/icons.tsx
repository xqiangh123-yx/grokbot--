import type { CSSProperties } from 'react';
import {
  ICONS,
  mascotAvatar,
  workshopRoomSvg,
  cauldronStageSvg,
  creatureSvg,
  mineStageSvg,
  comicKidSvg
} from './svg';

export function SvgHtml({
  html,
  className,
  style
}: {
  html: string;
  className?: string;
  style?: CSSProperties;
}) {
  return <span className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} aria-hidden="true" />;
}

export function IconBack({ size = 20 }: { size?: number }) {
  return <SvgHtml html={ICONS.back(size)} />;
}
export function IconShield({ size = 16 }: { size?: number }) {
  return <SvgHtml html={ICONS.shield(size)} />;
}
export function IconStar({ size = 16, fill }: { size?: number; fill?: string }) {
  return <SvgHtml html={ICONS.star(size, fill)} />;
}
export function IconFlame({ size = 15 }: { size?: number }) {
  return <SvgHtml html={ICONS.flame(size)} />;
}
export function IconSound({ size = 18 }: { size?: number }) {
  return <SvgHtml html={ICONS.sound(size)} />;
}
export function IconHammer({ size = 22 }: { size?: number }) {
  return <SvgHtml html={ICONS.hammer(size)} />;
}
export function IconPickaxe({ size = 24 }: { size?: number }) {
  return <SvgHtml html={ICONS.pickaxe(size)} />;
}
export function IconFlask({ size = 22, color }: { size?: number; color?: string }) {
  return <SvgHtml html={ICONS.flask(size, color)} />;
}
export function IconMask({ size = 24 }: { size?: number }) {
  return <SvgHtml html={ICONS.mask(size)} />;
}
export function IconTrophy({ size = 24 }: { size?: number }) {
  return <SvgHtml html={ICONS.trophy(size)} />;
}
export function IconCheck({ size = 15 }: { size?: number }) {
  return <SvgHtml html={ICONS.check(size)} />;
}
export function IconLoupe({ size = 18 }: { size?: number }) {
  return <SvgHtml html={ICONS.loupe(size)} />;
}
export function IconClose({ size = 18 }: { size?: number }) {
  return <SvgHtml html={ICONS.close(size)} />;
}
export function IconMoon({ size = 42 }: { size?: number }) {
  return <SvgHtml html={ICONS.moon(size)} />;
}
export function MascotAvatar({ size = 30 }: { size?: number }) {
  return <SvgHtml html={mascotAvatar(size)} />;
}
export function WorkshopRoom() {
  return <SvgHtml className="svg-fill" html={workshopRoomSvg()} />;
}
export function CauldronStage({ step, hits, liquidColor }: { step: number; hits?: number; liquidColor?: string }) {
  return <SvgHtml html={cauldronStageSvg(step, hits, liquidColor)} />;
}
export function CreatureArt({ id, size = 84 }: { id: string; size?: number }) {
  return <SvgHtml html={creatureSvg(id, size)} />;
}
export function MineStage({ progress, oreSymbol }: { progress?: number; oreSymbol?: string }) {
  return <SvgHtml html={mineStageSvg(progress, oreSymbol)} />;
}
export function ComicKid({ mood, size = 56 }: { mood: 'angry' | 'sad' | 'happy'; size?: number }) {
  return <SvgHtml html={comicKidSvg(mood, size)} />;
}
