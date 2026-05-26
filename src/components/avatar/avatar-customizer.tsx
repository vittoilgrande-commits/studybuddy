"use client";

import type { ComponentType } from "react";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Check,
  Glasses,
  GraduationCap,
  Headphones,
  Laptop,
  Loader2,
  Mic,
  Palette,
  Shirt,
  Sparkles,
} from "lucide-react";
import { useFormStatus } from "react-dom";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { Button } from "@/components/ui/button";
import {
  accessoryItems,
  canUseCosmetic,
  outfitItems,
  paletteItems,
  roomItems,
  unlockLabel,
  type CosmeticItem,
} from "@/lib/avatar-shop";
import { getAvatarLook } from "@/lib/avatar-catalog";
import { PLAN_CATALOG, type BillingPlanId } from "@/lib/billing/plans";
import { getPersona, personas, type PersonaKey } from "@/lib/personas";
import { cn } from "@/lib/utils";

export interface AvatarCustomizerProfile {
  avatar_name: string | null;
  avatar_style: string | null;
  study_goal: string | null;
  difficulty_level: string | null;
  avatar_outfit: string | null;
  avatar_accessory: string | null;
  avatar_room: string | null;
  avatar_palette: string | null;
}

interface AvatarCustomizerProps {
  profile: AvatarCustomizerProfile;
  planId: BillingPlanId;
  xp: number;
  returnTo: string;
  action: (formData: FormData) => void | Promise<void>;
  showHeader?: boolean;
}

const accessoryIcons: Record<string, ComponentType<{ className?: string }>> = {
  none: Sparkles,
  headphones: Headphones,
  glasses: Glasses,
  book: BookOpen,
  laptop: Laptop,
  cap: GraduationCap,
  potion: Palette,
};

export function AvatarCustomizer({
  profile,
  planId,
  xp,
  returnTo,
  action,
  showHeader = true,
}: AvatarCustomizerProps) {
  const [avatarName, setAvatarName] = useState(profile.avatar_name ?? "Buddy");
  const [studyGoal, setStudyGoal] = useState(profile.study_goal ?? "");
  const [difficultyLevel, setDifficultyLevel] = useState(profile.difficulty_level ?? "adaptive");
  const [avatarStyle, setAvatarStyle] = useState<PersonaKey>(getPersona(profile.avatar_style).key);
  const [outfit, setOutfit] = useState(profile.avatar_outfit ?? "cream-hoodie");
  const [accessory, setAccessory] = useState(profile.avatar_accessory ?? "none");
  const [room, setRoom] = useState(profile.avatar_room ?? "warm-studio");
  const [palette, setPalette] = useState(profile.avatar_palette ?? "cream");

  const persona = getPersona(avatarStyle);
  const look = getAvatarLook(avatarStyle);
  const selectedRoom = roomItems.find((item) => item.id === room) ?? roomItems[0];
  const selectedOutfit = outfitItems.find((item) => item.id === outfit) ?? outfitItems[0];
  const selectedAccessory = accessoryItems.find((item) => item.id === accessory) ?? accessoryItems[0];
  const selectedPalette = paletteItems.find((item) => item.id === palette) ?? paletteItems[0];
  const planName = PLAN_CATALOG[planId].name;
  const AccentIcon = accessoryIcons[selectedAccessory.id] ?? Sparkles;

  const motionStates = useMemo(
    () => [
      { label: "Respira", value: "idle" },
      { label: "Ascolta", value: "listening" },
      { label: "Parla", value: "speaking" },
      { label: "Pensa", value: "thinking" },
    ],
    [],
  );

  function chooseCosmetic(item: CosmeticItem, setter: (value: string) => void, currentId: string) {
    if (canUseCosmetic(item, planId, xp) || currentId === item.id) {
      setter(item.id);
    }
  }

  return (
    <form action={action} className="relative grid gap-5 xl:grid-cols-[4.5rem_minmax(24rem,1fr)_minmax(21rem,26rem)] 2xl:grid-cols-[5rem_minmax(27rem,1fr)_29rem_28rem]">
      <input type="hidden" name="return_to" value={returnTo} />
      <input type="hidden" name="avatar_name" value={avatarName} />
      <input type="hidden" name="study_goal" value={studyGoal} />
      <input type="hidden" name="difficulty_level" value={difficultyLevel} />
      <input type="hidden" name="avatar_style" value={avatarStyle} />
      <input type="hidden" name="avatar_outfit" value={outfit} />
      <input type="hidden" name="avatar_accessory" value={accessory} />
      <input type="hidden" name="avatar_room" value={room} />
      <input type="hidden" name="avatar_palette" value={palette} />

      <PremiumPanel className="hidden p-3 xl:block">
        <div className="space-y-3">
          {[Sparkles, Headphones, Mic, Palette, Shirt].map((Icon, index) => (
            <div
              key={index}
              className={`flex h-12 w-12 items-center justify-center rounded-[1rem] ${index === 0 ? "bg-[#eee3ff] text-[#7c5cff]" : "text-muted-foreground"}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          ))}
        </div>
      </PremiumPanel>

      <PremiumPanel className="relative h-[42rem] min-h-[42rem] self-start overflow-hidden p-4">
        <motion.div
          className="absolute inset-0"
          animate={{ opacity: [0.94, 1, 0.94] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ background: selectedRoom.gradient }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.32),rgba(255,255,255,0)_42%,rgba(56,40,29,0.24))]" />
        {showHeader ? (
          <div className="absolute left-8 top-8 z-10 rounded-full bg-white/70 px-4 py-2 text-sm font-medium shadow-sm backdrop-blur">
            Anteprima viva
          </div>
        ) : null}
        <div className="absolute right-8 top-8 z-10 flex gap-2">
          {motionStates.map((state) => (
            <span key={state.value} className="rounded-full bg-white/55 px-3 py-1 text-xs font-medium text-[#5c5048] shadow-sm backdrop-blur">
              {state.label}
            </span>
          ))}
        </div>
        <div className="absolute bottom-8 left-8 right-8 h-20 rounded-[50%] bg-black/12 blur-xl" />
        <div className="absolute inset-x-6 bottom-7 top-16">
          <AvatarStage
            avatarStyle={avatarStyle}
            avatarOutfit={outfit}
            avatarAccessory={accessory}
            avatarRoom={room}
            avatarPalette={palette}
            mode="full"
            showChrome={false}
            interactive={false}
            className="h-full min-h-0 rounded-[1.25rem] border border-white/35 bg-white/12 shadow-[0_24px_70px_rgba(78,58,41,0.18)]"
            avatarClassName="h-[108%] max-w-[34rem]"
          />
        </div>
        <motion.div
          className="absolute bottom-7 left-7 z-10 max-w-[22rem] rounded-[1.2rem] border border-white/60 bg-white/76 p-4 shadow-[0_22px_60px_rgba(64,43,29,0.18)] backdrop-blur-xl"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#7c5cff]">
            <AccentIcon className="h-4 w-4" />
            {selectedAccessory.label} - {selectedOutfit.label} - {selectedPalette.label}
          </div>
          <h2 className="text-2xl font-semibold tracking-normal">{avatarName || persona.name}</h2>
          <p className="mt-2 text-sm leading-6 text-[#5d514a]">{persona.sample}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e9dfd5]">
            <div className="h-full rounded-full" style={{ width: "68%", backgroundColor: selectedRoom.accent ?? look.accent }} />
          </div>
        </motion.div>
      </PremiumPanel>

      <PremiumPanel className="p-5">
        <p className="text-sm text-muted-foreground">Look del compagno</p>
        <h2 className="text-xl font-semibold">Avatar, outfit e dettagli</h2>
        <p className="mt-2 text-sm text-[#6a5d54]">
          Piano: {planName}. Hai {xp} XP per sblocchi cosmetici.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {personas.map((personaOption) => (
            <button
              key={personaOption.key}
              type="button"
              onClick={() => setAvatarStyle(personaOption.key)}
              className={cn(
                "relative overflow-hidden rounded-[1rem] border border-white/55 bg-white/65 p-2 text-left shadow-sm transition hover:-translate-y-0.5",
                avatarStyle === personaOption.key ? "ring-2 ring-[#7c5cff]" : "",
              )}
            >
              <div className="relative h-24 overflow-hidden rounded-[0.8rem] bg-[#f2dfd0]">
                <AvatarStage
                  avatarStyle={personaOption.key}
                  avatarOutfit={outfit}
                  avatarAccessory={avatarStyle === personaOption.key ? accessory : "none"}
                  avatarRoom={room}
                  avatarPalette={palette}
                  mode="compact"
                  showChrome={false}
                  emotionOverride={avatarStyle === personaOption.key ? "speaking" : "idle"}
                  interactive={false}
                  syncPersona={false}
                  className="h-full min-h-0 rounded-[0.8rem] border-0 bg-transparent"
                  avatarClassName="h-[132%] max-w-[8.5rem]"
                />
              </div>
              <span className="mt-2 block text-xs font-semibold">{personaOption.name}</span>
              {avatarStyle === personaOption.key ? (
                <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#7c5cff] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Field label="Nome avatar" value={avatarName} onChange={setAvatarName} />
          <Field label="Obiettivo" value={studyGoal} onChange={setStudyGoal} placeholder="Interrogazione di biologia" />
          <label className="grid gap-2 text-sm font-medium">
            Difficolta
            <select
              value={difficultyLevel}
              onChange={(event) => setDifficultyLevel(event.target.value)}
              className="h-11 rounded-[1rem] border border-white/60 bg-white/72 px-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
            >
              <option value="gentle">Gentile</option>
              <option value="adaptive">Adattiva</option>
              <option value="exam">Pressione esame</option>
            </select>
          </label>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {outfitItems.map((item) => (
            <CosmeticButton key={item.id} item={item} selected={outfit === item.id} planId={planId} xp={xp} onClick={() => chooseCosmetic(item, setOutfit, outfit)}>
              <span className="block aspect-square rounded-[0.8rem]" style={{ backgroundColor: item.color ?? "#d9c1a7" }} />
            </CosmeticButton>
          ))}
        </div>

        <h2 className="mt-7 text-lg font-semibold">Accessori</h2>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {accessoryItems.map((item) => {
            const Icon = accessoryIcons[item.id] ?? Sparkles;
            return (
              <CosmeticButton key={item.id} item={item} selected={accessory === item.id} planId={planId} xp={xp} onClick={() => chooseCosmetic(item, setAccessory, accessory)}>
                <Icon className="mx-auto h-5 w-5 text-[#7c5cff]" />
              </CosmeticButton>
            );
          })}
        </div>

        <h2 className="mt-7 text-lg font-semibold">Colori principali</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {paletteItems.map((item) => {
            const unlocked = canUseCosmetic(item, planId, xp) || palette === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => chooseCosmetic(item, setPalette, palette)}
                disabled={!unlocked}
                className={cn("relative h-10 w-10 rounded-full border-2 border-white shadow-sm transition hover:scale-105 disabled:opacity-45 disabled:grayscale", palette === item.id ? "ring-2 ring-[#7c5cff] ring-offset-2" : "")}
                style={{ backgroundColor: item.color ?? look.hoodie }}
                aria-label={item.label}
                title={unlocked ? item.label : `${item.label} - ${unlockLabel(item)}`}
              />
            );
          })}
        </div>

        <AvatarSaveButton />
      </PremiumPanel>

      <div className="space-y-5 xl:col-span-2 xl:col-start-2 2xl:col-auto 2xl:col-start-auto">
        <PremiumPanel className="p-5">
          <h2 className="text-lg font-semibold">Stanza / Ambiente</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {roomItems.map((item) => {
              const unlocked = canUseCosmetic(item, planId, xp) || room === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => chooseCosmetic(item, setRoom, room)}
                  disabled={!unlocked}
                  className={cn(
                    "relative cursor-pointer overflow-hidden rounded-[1rem] p-3 text-left text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-55 disabled:grayscale",
                    room === item.id ? "ring-2 ring-[#7c5cff] ring-offset-2" : "",
                  )}
                  style={{ background: item.gradient }}
                >
                  <span className="absolute inset-0 bg-black/12" />
                  <span className="relative block min-h-20 rounded-[0.8rem] border border-white/22 bg-white/10 p-2 backdrop-blur-sm">
                    {item.label}
                    <span className="absolute bottom-2 left-2 h-2 w-10 rounded-full" style={{ backgroundColor: item.accent }} />
                    {!unlocked ? <span className="absolute right-2 top-2 rounded-full bg-black/38 px-2 py-1 text-[0.68rem]">{unlockLabel(item)}</span> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </PremiumPanel>

        <PremiumPanel className="p-5">
          <p className="inline-flex rounded-full bg-[#eee3ff] px-3 py-1 text-sm text-[#6d55ed]">{persona.label}</p>
          <h2 className="mt-3 text-2xl font-semibold">{persona.name}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{persona.behavior}</p>
          <div className="mt-5 rounded-[1rem] bg-white/65 p-3">
            <p className="text-sm">&quot;{persona.sample}&quot;</p>
          </div>
        </PremiumPanel>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 rounded-[1rem] border border-white/60 bg-white/72 px-3 text-sm shadow-sm outline-none placeholder:text-[#9b8f86] focus:ring-2 focus:ring-[#7c5cff]/25"
      />
    </label>
  );
}

function CosmeticButton({
  item,
  selected,
  planId,
  xp,
  onClick,
  children,
}: {
  item: CosmeticItem;
  selected: boolean;
  planId: BillingPlanId;
  xp: number;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const unlocked = canUseCosmetic(item, planId, xp) || selected;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!unlocked}
      className={cn(
        "group relative rounded-[1rem] border border-white/55 bg-white/65 p-3 text-center text-xs font-medium shadow-sm transition hover:-translate-y-0.5 disabled:opacity-55 disabled:grayscale",
        selected ? "ring-2 ring-[#7c5cff]" : "",
      )}
    >
      {children}
      <span className="mt-2 block">{item.label}</span>
      {selected ? (
        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#7c5cff] text-white">
          <Check className="h-3 w-3" />
        </span>
      ) : null}
      {!unlocked ? (
        <span className="mt-2 block rounded-full bg-[#2b2521]/8 px-2 py-1 text-[0.68rem] text-[#6a5d54]">
          {unlockLabel(item)}
        </span>
      ) : null}
    </button>
  );
}

function AvatarSaveButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="mt-7 h-12 w-full rounded-[1rem] bg-[#7c5cff] hover:bg-[#6d55ed]">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
      {pending ? "Salvataggio..." : "Salva modifiche"}
    </Button>
  );
}
