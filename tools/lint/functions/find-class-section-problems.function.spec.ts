import { describe, expect, it } from 'vitest';
import { findClassSectionProblems } from './find-class-section-problems.function.ts';

const PATH: string = 'projects/antoniocorraliza/foundry-ui/probe/src/components/foundry-probe/foundry-probe.component.ts';

function checkClass(lines: ReadonlyArray<string>): Array<string> {
  return findClassSectionProblems(PATH, ['export class FoundryProbeComponent {', ...lines, '}', ''].join('\n'));
}

describe('findClassSectionProblems', () => {
  it('accepts the sections in the order of the guide, with each member in its own', () => {
    const lines: ReadonlyArray<string> = [
      '  // INJECTORS',
      '  private readonly destroyRef: DestroyRef = inject(DestroyRef);',
      '',
      '  // EVENT BINDING',
      '  readonly closed: OutputEmitterRef<void> = output();',
      '',
      '  // DATA BINDING',
      '  readonly label: InputSignal<string> = input.required<string>();',
      '  readonly value: ModelSignal<string> = model<string>();',
      '',
      '  // LISTENERS',
      '  private resizeObserver: ResizeObserver | null = null;',
      '',
      '  // CONTROL VARIABLES',
      '  private readonly maximum: number = 3;',
      '  protected readonly isOpen: WritableSignal<boolean> = signal(false);',
      '',
      '  // DERIVED STATE',
      '  protected readonly title: Signal<string> = computed(() => this.label().trim());',
      '  protected readonly draft: WritableSignal<string> = linkedSignal(() => this.value());',
      '  protected readonly items: Signal<Array<string>> = toSignal(this.itemsObservable, { initialValue: [] });',
      '  protected readonly panel: Signal<ElementRef | undefined> = viewChild<ElementRef>("panel");',
      '  protected readonly options: Signal<ReadonlyArray<ElementRef>> = contentChildren<ElementRef>("option");',
      '',
      '  // LIFECYCLE HOOKS',
      '  private readonly logEffect: EffectRef = effect(() => this.log());',
      '  ngOnInit(): void {',
      '    this.load();',
      '  }',
      '',
      '  // ACTIONS',
      '  private load(): void {}',
      '',
      '  // HANDLERS',
      '  protected onClose(): void {}',
    ];
    expect(checkClass(lines)).toEqual([]);
  });

  it('rejects a marker that is not a section of the guide', () => {
    expect(checkClass(['  // HELPERS', '  private load(): void {}'])).toEqual([`${PATH}:2: unknown class section: // HELPERS`]);
  });

  it('rejects a section after a later one and a section written twice', () => {
    const lines: ReadonlyArray<string> = [
      '  // ACTIONS',
      '  private load(): void {}',
      '',
      '  // INJECTORS',
      '  private readonly destroyRef: DestroyRef = inject(DestroyRef);',
      '',
      '  // ACTIONS',
      '  private save(): void {}',
    ];
    expect(checkClass(lines)).toEqual([
      `${PATH}:5: class section out of order: // INJECTORS`,
      `${PATH}:8: class section out of order: // ACTIONS`,
    ]);
  });

  it('rejects a member under the section of another kind of member', () => {
    const lines: ReadonlyArray<string> = [
      '  // DATA BINDING',
      '  readonly closed: OutputEmitterRef<void> = output();',
      '',
      '  // CONTROL VARIABLES',
      '  protected readonly title: Signal<string> = computed(() => this.label());',
      '  protected readonly panel: Signal<ElementRef | undefined> = viewChild.required<ElementRef>("panel");',
      '',
      '  // ACTIONS',
      '  private readonly destroyRef: DestroyRef = inject(DestroyRef);',
      '  ngOnDestroy(): void {}',
    ];
    expect(checkClass(lines)).toEqual([
      `${PATH}:3: output() goes under // EVENT BINDING, not // DATA BINDING`,
      `${PATH}:6: computed() goes under // DERIVED STATE, not // CONTROL VARIABLES`,
      `${PATH}:7: viewChild() goes under // DERIVED STATE, not // CONTROL VARIABLES`,
      `${PATH}:10: inject() goes under // INJECTORS, not // ACTIONS`,
      `${PATH}:11: ngOnDestroy goes under // LIFECYCLE HOOKS, not // ACTIONS`,
    ]);
  });

  it('rejects a member above the first marker of a class that has markers', () => {
    const lines: ReadonlyArray<string> = [
      '  readonly isOpen: WritableSignal<boolean> = signal(false);',
      '',
      '  // ACTIONS',
      '  private load(): void {}',
    ];
    expect(checkClass(lines)).toEqual([`${PATH}:2: signal() goes under // CONTROL VARIABLES, not above the first section`]);
  });

  it('leaves alone a class without markers, such as a service that only returns what the server sends', () => {
    const lines: ReadonlyArray<string> = [
      '  private readonly httpClientSE: HttpClient = inject(HttpClient);',
      '  loadItems(): Observable<Array<string>> {',
      "    return this.httpClientSE.get<Array<string>>('/items');",
      '  }',
    ];
    expect(checkClass(lines)).toEqual([]);
  });
});
