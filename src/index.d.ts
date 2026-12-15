interface Binding { destroy(): void }
export declare function bindToggle(button: HTMLButtonElement): Binding & {
  toggle(): void
  setPressed(value: boolean): void
}
export declare function bindDialog(dialog: HTMLDialogElement, options?: {
  trigger?: HTMLElement
  initialFocus?: HTMLElement
}): Binding & {
  open(): void
  close(value?: string): void
}
export declare function bindTabs(root: HTMLElement): Binding & {
  select(tab: HTMLElement, focus?: boolean): void
}
export declare function bindUI(root: Document | HTMLElement): Binding
export declare function bindLetterGlobe(root: HTMLElement, options?: { autoplay?: boolean }): Binding & {
  play(): void
  pause(): void
  rotate(degrees: number): void
}
export declare function bindWordDeck(root: HTMLElement): Binding & {
  select(position: number): void
  getIndex(): number
}
export declare function bindDemoCode(root: HTMLElement, options?: { seconds?: number }): Binding
export declare function bindLanyard(root: HTMLElement): Binding & { next(): void; flip(): void }
export declare function bindParallaxCard(root: HTMLElement, options?: { maxTilt?: number }): Binding & {
  open(): void
  close(): void
  reset(): void
}
