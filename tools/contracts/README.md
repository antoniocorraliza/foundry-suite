# Port types: the copy in UI and the contract tests

Core defines the ports that UI implements, `FoundryUserNotifier` and `FoundryDialogPresenter`, in `src/interfaces/`. UI never imports Core, so each entry of UI that implements a port keeps a copy of the types that the port uses. TypeScript only treats two conditional types from different packages as the same when the text after each `extends` is identical, so the copy is byte for byte.

| Where                                                        | What                                                                                     |
| :----------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `projects/antoniocorraliza/foundry-core/src/contract/`       | The port types, one per file (rule 13 of `CONTRIBUTING.md`). The only place to edit them |
| `projects/antoniocorraliza/foundry-ui/<entry>/src/contract/` | The copies, at the same paths, in `notification/` and `dialog/`                          |
| `tools/contracts/constants/contract-copies.constant.ts`      | Which port types each entry of UI receives                                               |
| `contract-tests/`                                            | Type tests compiled against the tarballs of the three packages                           |

## Scripts

| Script                     | What it does                                                                                                                                                                                                            |
| :------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run contracts:check`  | Fails when a copy is missing, differs from its Core file or copies no port type, and when a port type imports anything but `@angular/core`, `rxjs` or another port type of the same entry of UI. Part of `npm run lint` |
| `npm run contracts:update` | Rewrites the copies from Core and removes the ones that copy no port type                                                                                                                                               |
| `npm run test:contracts`   | After `npm run build`: unpacks the tarballs into `contract-tests/node_modules` and compiles `contract-tests/` twice, with and without `exactOptionalPropertyTypes`                                                      |

## Adding or changing a port type

1. Write the type in `foundry-core/src/contract/types/<name>.type.ts` or `interfaces/<name>.interface.ts` and export it from `foundry-core/src/public-api.ts`. Inside an `extends`, use only Angular types, literal types, interfaces and `infer`: an alias of our own there makes the copy a different type.
2. A new type: add its name to the entry of UI that implements its port in `CONTRACT_COPIES`, and export it from `src/public-api.ts` of that entry.
3. Run `npm run contracts:update` and commit the copies with the change.
4. Add its cases to `contract-tests/src/`, then run `npm run build && npm run test:contracts`.

A change to a port type is a major change of Core.

## Contract tests

`contract-tests/` is written as an app would write it: it imports the entries of UI (`/dialog`, `/notification`), never its root, and resolves the packages through the `exports` of their tarballs, with Angular from the installation at the root of the repository. Each `@ts-expect-error` line fails the compilation if it stops being an error.

`dialog-port.test-d.ts` checks what each kind of dialog component gives for its data and result, that each port type of Core equals its copy in UI, and that the options and the result of `open` match the port for each component, since a method that accepts more would still be assignable. Until UI has its services, a stand-in built from the copied types and the `size` option of UI takes their place.
