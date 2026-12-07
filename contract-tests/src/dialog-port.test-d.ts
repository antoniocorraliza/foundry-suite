import type { ComponentRef, InputSignal, InputSignalWithTransform, ModelSignal, Signal, Type, WritableSignal } from '@angular/core';
import { ApplicationRef, booleanAttribute, createComponent, EnvironmentInjector, inject, Input, input, model, signal } from '@angular/core';
import type { Observable } from 'rxjs';
import { of } from 'rxjs';
import type {
  FoundryConfirmationOptions,
  FoundryDialogComponentWithoutDialogData,
  FoundryDialogDataOf,
  FoundryDialogDismissal,
  FoundryDialogHandle,
  FoundryDialogInvalidReferenceInput,
  FoundryDialogLabel,
  FoundryDialogOpenOptions,
  FoundryDialogOutcome,
  FoundryDialogPresenter,
  FoundryDialogReference,
  FoundryDialogResultOf,
} from '@antoniocorraliza/foundry-core';
import type {
  FoundryConfirmationOptions as UiConfirmationOptions,
  FoundryDialogComponentWithoutDialogData as UiComponentWithoutDialogData,
  FoundryDialogDataOf as UiDialogDataOf,
  FoundryDialogDismissal as UiDialogDismissal,
  FoundryDialogHandle as UiDialogHandle,
  FoundryDialogInvalidReferenceInput as UiInvalidReferenceInput,
  FoundryDialogLabel as UiDialogLabel,
  FoundryDialogOpenOptions as UiDialogOpenOptions,
  FoundryDialogOutcome as UiDialogOutcome,
  FoundryDialogReference as UiDialogReference,
  FoundryDialogResultOf as UiDialogResultOf,
} from '@antoniocorraliza/foundry-ui/dialog';
import { expectType } from './functions/expect-type.function';
import type { Equal } from './types/equal.type';
import type { Mutual } from './types/mutual.type';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a component chosen at run time is typed any
type AnyComponent = any;

interface Ticket {
  readonly id: string;
}

class EditTicketDialog {
  readonly dialogData: InputSignal<{ ticket: Ticket }> = input.required<{ ticket: Ticket }>();
  readonly dialogReference: InputSignal<FoundryDialogReference<Ticket | null>> = input.required<FoundryDialogReference<Ticket | null>>();
}

class OptionalDataDialog {
  readonly dialogData: InputSignal<{ hint: string } | undefined> = input<{ hint: string }>();
  readonly dialogReference: InputSignal<FoundryDialogReference<boolean>> = input.required<FoundryDialogReference<boolean>>();
}

class DecoratorDialog {
  @Input() dialogData?: { id: number };
  @Input() dialogReference?: FoundryDialogReference<number>;
}

class RequiredDecoratorDialog {
  @Input() dialogData!: { id: number };
}

class InfoDialog {
  readonly title: string = 'x';
}

class OtherMembersDialog {
  readonly title: string = 'x';
  readonly isOpen: WritableSignal<boolean> = signal(false);
  reset(): void {
    this.isOpen.set(false);
  }
}

class BrokenReferenceDialog {
  readonly dialogReference: InputSignal<string> = input.required<string>();
}

class DefaultDataDialog {
  readonly dialogData: InputSignal<{ hint: string }> = input<{ hint: string }>({ hint: '' });
}

class OptionalByUndefinedDialog {
  readonly dialogData: InputSignal<{ hint: string } | undefined> = input<{ hint: string } | undefined>();
}

class PlainPropertyDialog {
  readonly dialogData: { hint: string } = { hint: '' };
}

class TransformDialog {
  readonly dialogData: InputSignalWithTransform<boolean, unknown> = input.required({ transform: booleanAttribute });
}

class ModelDialog {
  readonly dialogData: ModelSignal<{ count: number }> = model.required<{ count: number }>();
}

class ProtectedInputDialog {
  protected readonly dialogData: InputSignal<{ ticket: Ticket }> = input.required<{ ticket: Ticket }>();
}

class OptionalReferenceDialog {
  readonly dialogReference: InputSignal<FoundryDialogReference<string> | undefined> = input<FoundryDialogReference<string>>();
}

interface DialogPresentationOptions {
  readonly size?: 'small' | 'medium' | 'large';
}

interface DialogServiceStandIn {
  open<C>(component: Type<C>, options: UiDialogOpenOptions<C> & DialogPresentationOptions): UiDialogHandle<UiDialogResultOf<C>>;
  confirm(options: UiConfirmationOptions): Observable<boolean>;
  closeAll(): void;
  readonly openDialogCount: Signal<number>;
}

class OwnDialogPresenter implements FoundryDialogPresenter {
  private readonly applicationRef: ApplicationRef = inject(ApplicationRef);
  private readonly environmentInjector: EnvironmentInjector = inject(EnvironmentInjector);
  readonly openDialogCount: Signal<number> = signal(0);

  open<C>(component: Type<C>, options: FoundryDialogOpenOptions<C>): FoundryDialogHandle<FoundryDialogResultOf<C>> {
    const componentRef: ComponentRef<C> = createComponent(component, { environmentInjector: this.environmentInjector });
    const data: unknown = (options as { readonly data?: unknown }).data;
    componentRef.setInput('dialogData', data);
    this.applicationRef.attachView(componentRef.hostView);
    const handle: FoundryDialogHandle<unknown> = {
      outcome: of({ kind: 'dismissed', dismissedBy: 'unavailable' }),
      close: () => componentRef.destroy(),
      dismiss: () => componentRef.destroy(),
    };
    return handle as FoundryDialogHandle<FoundryDialogResultOf<C>>;
  }

  confirm(options: FoundryConfirmationOptions): Observable<boolean> {
    return of(options.title === '');
  }

  closeAll(): void {
    this.applicationRef.tick();
  }
}

type UiOptions<C> = Parameters<typeof ui.open<C>>[1];
type UiExtras<C> = Omit<UiOptions<C>, keyof FoundryDialogOpenOptions<C> | 'ariaLabel' | 'ariaLabelledBy'>;
type SameAsPort<C> =
  Mutual<UiOptions<C>, FoundryDialogOpenOptions<C> & UiExtras<C>> extends true
    ? Equal<ReturnType<typeof ui.open<C>>, ReturnType<typeof port.open<C>>>
    : false;
type SameCopy<C> =
  Equal<FoundryDialogDataOf<C>, UiDialogDataOf<C>> extends true
    ? Equal<FoundryDialogResultOf<C>, UiDialogResultOf<C>> extends true
      ? Mutual<FoundryDialogOpenOptions<C>, UiDialogOpenOptions<C>>
      : false
    : false;

declare const ui: DialogServiceStandIn;
const port: FoundryDialogPresenter = ui;
const ownPort: FoundryDialogPresenter = new OwnDialogPresenter();

expectType<Equal<FoundryDialogDataOf<EditTicketDialog>, { ticket: Ticket }>>();
expectType<Equal<FoundryDialogResultOf<EditTicketDialog>, Ticket | null>>();
expectType<Equal<FoundryDialogDataOf<OptionalDataDialog>, { hint: string } | undefined>>();
expectType<Equal<FoundryDialogResultOf<OptionalDataDialog>, boolean>>();
expectType<Equal<FoundryDialogDataOf<DecoratorDialog>, { id: number } | undefined>>();
expectType<Equal<FoundryDialogResultOf<DecoratorDialog>, number>>();
expectType<Equal<FoundryDialogDataOf<RequiredDecoratorDialog>, { id: number }>>();
expectType<Equal<FoundryDialogDataOf<InfoDialog>, undefined>>();
expectType<Equal<FoundryDialogResultOf<InfoDialog>, void>>();
expectType<Equal<FoundryDialogDataOf<OtherMembersDialog>, undefined>>();
expectType<Equal<FoundryDialogResultOf<OtherMembersDialog>, void>>();
expectType<Equal<FoundryDialogResultOf<BrokenReferenceDialog>, never>>();
expectType<Equal<FoundryDialogDataOf<DefaultDataDialog>, { hint: string }>>();
expectType<Equal<FoundryDialogDataOf<OptionalByUndefinedDialog>, { hint: string } | undefined>>();
expectType<Equal<FoundryDialogDataOf<PlainPropertyDialog>, { hint: string }>>();
expectType<Equal<FoundryDialogDataOf<TransformDialog>, unknown>>();
expectType<Equal<FoundryDialogDataOf<ModelDialog>, { count: number }>>();
expectType<Equal<FoundryDialogDataOf<ProtectedInputDialog>, undefined>>();
expectType<Equal<FoundryDialogResultOf<OptionalReferenceDialog>, string>>();
expectType<Equal<FoundryDialogDataOf<AnyComponent>, unknown>>();
expectType<Equal<FoundryDialogResultOf<AnyComponent>, unknown>>();

expectType<Equal<FoundryDialogReference<Ticket>, UiDialogReference<Ticket>>>();
expectType<Equal<FoundryDialogOutcome<Ticket>, UiDialogOutcome<Ticket>>>();
expectType<Equal<FoundryDialogDismissal, UiDialogDismissal>>();
expectType<Equal<FoundryDialogLabel, UiDialogLabel>>();
expectType<Equal<FoundryDialogHandle<Ticket>, UiDialogHandle<Ticket>>>();
expectType<Equal<FoundryConfirmationOptions, UiConfirmationOptions>>();
expectType<Equal<FoundryDialogComponentWithoutDialogData, UiComponentWithoutDialogData>>();
expectType<Equal<FoundryDialogInvalidReferenceInput, UiInvalidReferenceInput>>();
expectType<SameCopy<EditTicketDialog>>();
expectType<SameCopy<OptionalDataDialog>>();
expectType<SameCopy<DecoratorDialog>>();
expectType<SameCopy<RequiredDecoratorDialog>>();
expectType<SameCopy<InfoDialog>>();
expectType<SameCopy<OtherMembersDialog>>();
expectType<SameCopy<BrokenReferenceDialog>>();
expectType<SameCopy<DefaultDataDialog>>();
expectType<SameCopy<OptionalByUndefinedDialog>>();
expectType<SameCopy<PlainPropertyDialog>>();
expectType<SameCopy<TransformDialog>>();
expectType<SameCopy<ModelDialog>>();
expectType<SameCopy<ProtectedInputDialog>>();
expectType<SameCopy<OptionalReferenceDialog>>();
expectType<SameCopy<AnyComponent>>();

expectType<SameAsPort<EditTicketDialog>>();
expectType<SameAsPort<OptionalDataDialog>>();
expectType<SameAsPort<DecoratorDialog>>();
expectType<SameAsPort<RequiredDecoratorDialog>>();
expectType<SameAsPort<InfoDialog>>();
expectType<SameAsPort<OtherMembersDialog>>();
expectType<SameAsPort<BrokenReferenceDialog>>();
expectType<SameAsPort<DefaultDataDialog>>();
expectType<SameAsPort<OptionalByUndefinedDialog>>();
expectType<SameAsPort<PlainPropertyDialog>>();
expectType<SameAsPort<TransformDialog>>();
expectType<SameAsPort<ModelDialog>>();
expectType<SameAsPort<ProtectedInputDialog>>();
expectType<SameAsPort<OptionalReferenceDialog>>();
expectType<SameAsPort<AnyComponent>>();

declare const ticket: Ticket;
declare const dynamicComponent: Type<AnyComponent>;
port.open(EditTicketDialog, { ariaLabel: 'Edit ticket', data: { ticket } }).close(null);
port.open(OptionalDataDialog, { ariaLabel: 'x' }).close(true);
port.open(InfoDialog, { ariaLabelledBy: 'title-id' }).close();
port.open(OtherMembersDialog, { ariaLabel: 'x', closeOnEscape: false, closeOnBackdropClick: true, closeOnNavigation: false });
port.open(OptionalByUndefinedDialog, { ariaLabel: 'x' });
port.open(PlainPropertyDialog, { ariaLabel: 'x', data: { hint: 'y' } });
port.open(TransformDialog, { ariaLabel: 'x', data: 'true' });
port.open(ModelDialog, { ariaLabel: 'x', data: { count: 1 } });
port.open(RequiredDecoratorDialog, { ariaLabel: 'x', data: { id: 1 } });
port.open(OptionalReferenceDialog, { ariaLabel: 'x' }).close('done');
port.open(dynamicComponent, { ariaLabel: 'x', data: 42 }).close('anything');
ui.open(EditTicketDialog, { ariaLabel: 'x', data: { ticket }, size: 'large' });
ownPort.open(EditTicketDialog, { ariaLabel: 'x', data: { ticket } }).dismiss();
port.confirm({ title: 'Delete the ticket?', tone: 'danger' }).subscribe((isConfirmed) => console.log(isConfirmed));
port.open(InfoDialog, { ariaLabel: 'x' }).outcome.subscribe((outcome) => {
  if (outcome.kind === 'dismissed') console.log(outcome.dismissedBy);
});

// @ts-expect-error data with another shape
port.open(EditTicketDialog, { ariaLabel: 'x', data: { wrong: true } });
// @ts-expect-error the data of an input.required is missing
port.open(EditTicketDialog, { ariaLabel: 'x' });
// @ts-expect-error data for a component without dialogData
port.open(InfoDialog, { ariaLabel: 'x', data: { ticket } });
// @ts-expect-error data for a class with other members and without dialogData
port.open(OtherMembersDialog, { ariaLabel: 'x', data: 1 });
// @ts-expect-error data for a protected dialogData, which the types do not see
port.open(ProtectedInputDialog, { ariaLabel: 'x', data: { ticket } });
// @ts-expect-error a dialogReference that is not a FoundryDialogReference
port.open(BrokenReferenceDialog, { ariaLabel: 'x' });
// @ts-expect-error no accessible label
port.open(InfoDialog, {});
// @ts-expect-error a result of another type
port.open(EditTicketDialog, { ariaLabel: 'x', data: { ticket } }).close('no');
// @ts-expect-error a component without dialogReference closes without a result
port.open(InfoDialog, { ariaLabel: 'x' }).close('done');
// @ts-expect-error an input with a default value makes the data required
port.open(DefaultDataDialog, { ariaLabel: 'x' });
// @ts-expect-error the data of a model.required is missing
port.open(ModelDialog, { ariaLabel: 'x' });
// @ts-expect-error the data of an @Input() without a question mark is missing
port.open(RequiredDecoratorDialog, { ariaLabel: 'x' });
// @ts-expect-error a size is an option of UI, not of the port
port.open(InfoDialog, { ariaLabel: 'x', size: 'large' });
// @ts-expect-error the same data with another shape, calling UI directly
ui.open(EditTicketDialog, { ariaLabel: 'x', data: { wrong: true } });
// @ts-expect-error a size that UI does not have
ui.open(InfoDialog, { ariaLabel: 'x', size: 'huge' });
