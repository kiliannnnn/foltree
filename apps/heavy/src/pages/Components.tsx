import { Component, createSignal, onMount, onCleanup } from "solid-js";
import { Accordion, AccordionItem, Alert, Avatar, AvatarGroup, Badge, Breadcrumbs, BreadcrumbItem, Button, Card, CardBody, CardTitle, CardActions, CardFigure, Carousel, CarouselItem, Chat, ChatImage, ChatHeader, ChatFooter, ChatBubble, Checkbox, Collapse, CollapseTitle, CollapseContent, Countdown, Diff, DiffItem1, DiffItem2, DiffResizer, Divider, Dock, Drawer, DrawerToggle, DrawerContent, DrawerSide, DrawerOverlay, Fab, FabMainAction, Fieldset, FileInput, Filter, Footer, Hero, HoverGallery, Indicator, Input } from "components";

export const Components: Component = () => {
  const [counter, setCounter] = createSignal(59);
  let timer: ReturnType<typeof setInterval> | undefined;
  onMount(() => {
    timer = setInterval(() => setCounter((c) => (c > 0 ? c - 1 : 59)), 1000);
  });
  onCleanup(() => {
    if (timer) clearInterval(timer as unknown as number);
  });
  return (
    <div>
      <h1 class="text-2xl font-bold mb-4">Components showcase</h1>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Hero</h2>

        <div class="space-y-6">
          <Hero class="min-h-120 rounded bg-base-200">
            <div class="text-center">
              <div class="max-w-md">
                <h3 class="text-5xl font-bold">Hello there</h3>
                <p class="py-6">Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda excepturi exercitationem quasi. In deleniti eaque aut repudiandae et a id nisi.</p>
                <button class="btn btn-primary">Get Started</button>
              </div>
            </div>
          </Hero>

          <Hero class="min-h-120 rounded bg-base-200" contentClass="flex-col lg:flex-row">
            <img src="https://img.daisyui.com/images/stock/photo-1635805737707-575885ab0820.webp" class="max-w-sm rounded-lg shadow-2xl" alt="Tailwind CSS hero component" />
            <div>
              <h3 class="text-5xl font-bold">Box Office News!</h3>
              <p class="py-6">Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda excepturi exercitationem quasi. In deleniti eaque aut repudiandae et a id nisi.</p>
              <button class="btn btn-primary">Get Started</button>
            </div>
          </Hero>

          <Hero class="min-h-120 rounded" bgImage="https://img.daisyui.com/images/stock/photo-1507358522600-9f71e620c44e.webp" overlay contentClass="text-center text-neutral-content">
            <div class="max-w-md">
              <h3 class="mb-5 text-5xl font-bold">Hello there</h3>
              <p class="mb-5">Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda excepturi exercitationem quasi. In deleniti eaque aut repudiandae et a id nisi.</p>
              <button class="btn btn-primary">Get Started</button>
            </div>
          </Hero>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Indicator</h2>
        <div class="space-y-6">
          <Indicator>
            <span class="indicator-item status status-success"></span>
            <div class="grid w-32 h-32 rounded bg-base-300 place-items-center">content</div>
          </Indicator>

          <div class="indicator">
            <span class="indicator-item badge badge-primary">New</span>
            <div class="grid w-32 h-32 rounded bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item badge badge-secondary">12</span>
            <button class="btn">inbox</button>
          </div>

          <div class="tabs tabs-lift">
            <button class="tab">Messages</button>
            <button class="indicator tab tab-active">
              Notifications
              <span class="indicator-item badge">8</span>
            </button>
            <button class="tab">Requests</button>
          </div>

          <div class="avatar indicator">
            <span class="indicator-item badge badge-secondary">Justice</span>
            <div class="w-20 h-20 rounded-lg">
              <img alt="Tailwind CSS examples" src="https://img.daisyui.com/images/profile/demo/batperson@192.webp" />
            </div>
          </div>

          <div class="indicator">
            <span class="indicator-item badge">Required</span>
            <input type="text" placeholder="Your email address" class="input input-bordered" />
          </div>

          <div class="indicator my-6 mx-10">
            <div class="indicator-item indicator-bottom">
              <button class="btn btn-primary">Apply</button>
            </div>
            <div class="border border-base-300 shadow-sm card bg-base-100">
              <div class="card-body">
                <h2 class="card-title">Job Title</h2>
                <p>Rerum reiciendis beatae tenetur excepturi</p>
              </div>
            </div>
          </div>

          <div class="indicator max-w-xs">
            <span class="indicator-item indicator-center indicator-middle badge">Only available for Pro users</span>
            <img alt="Tailwind CSS examples" class="rounded" src="https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp" />
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-start badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-center badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-middle indicator-start badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-middle indicator-center badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-middle badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-bottom indicator-start badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-bottom indicator-center badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-bottom badge badge-secondary"></span>
            <div class="grid w-32 h-32 bg-base-300 place-items-center">content</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-top indicator-start badge">↖︎</span>
            <span class="indicator-item indicator-top indicator-center badge">↑</span>
            <span class="indicator-item indicator-top indicator-end badge">↗︎</span>
            <span class="indicator-item indicator-middle indicator-start badge">←</span>
            <span class="indicator-item indicator-middle indicator-center badge">●</span>
            <span class="indicator-item indicator-middle indicator-end badge">→</span>
            <span class="indicator-item indicator-bottom indicator-start badge">↙︎</span>
            <span class="indicator-item indicator-bottom indicator-center badge">↓</span>
            <span class="indicator-item indicator-bottom indicator-end badge">↘︎</span>
            <div class="grid w-60 h-32 bg-base-300 place-items-center">Box</div>
          </div>

          <div class="indicator">
            <span class="indicator-item indicator-start sm:indicator-middle md:indicator-bottom lg:indicator-center xl:indicator-end badge badge-secondary"></span>
            <div class="grid w-32 h-32 rounded bg-base-300 place-items-center">content</div>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Accordion — radio (single open)</h2>
        <Accordion name="demo-acc-1">
          <AccordionItem title="How do I create an account?" defaultOpen>
            Click the "Sign Up" button in the top right corner and follow the registration process.
          </AccordionItem>
          <AccordionItem title="I forgot my password. What should I do?">
            Click on "Forgot Password" on the login page and follow the instructions sent to your email.
          </AccordionItem>
          <AccordionItem title="How do I update my profile information?">
            Go to "My Account" settings and select "Edit Profile" to make changes.
          </AccordionItem>
        </Accordion>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Fieldset</h2>
        <div class="space-y-6">
          <Fieldset class="fieldset w-xs" legend="Page title">
            <input type="text" class="input" placeholder="My awesome page" />
            <p class="label">You can edit page title later on from settings</p>
          </Fieldset>

          <Fieldset class="fieldset w-xs bg-base-200 border border-base-300 p-4 rounded-box" legend="Page details">
            <label class="label">Title</label>
            <input type="text" class="input" placeholder="My awesome page" />
            <label class="label">Slug</label>
            <input type="text" class="input" placeholder="my-awesome-page" />
            <label class="label">Author</label>
            <input type="text" class="input" placeholder="Name" />
          </Fieldset>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">File input</h2>
        <div class="space-y-6">
          <FileInput />

          <FileInput variantClass="file-input-ghost" />

          <fieldset class="fieldset">
            <legend class="fieldset-legend">Pick a file</legend>
            <FileInput />
            <label class="label">Max size 2MB</label>
          </fieldset>

          <div class="flex flex-col gap-4 w-full items-center">
            <FileInput class="file-input-xs" />
            <FileInput class="file-input-sm" />
            <FileInput class="file-input-md" />
            <FileInput class="file-input-lg" />
            <FileInput class="file-input-xl" />
          </div>

          <div class="grid gap-2">
            <FileInput variantClass="file-input-primary" />
            <FileInput variantClass="file-input-secondary" />
            <FileInput variantClass="file-input-accent" />
            <FileInput variantClass="file-input-neutral" />
            <FileInput variantClass="file-input-info" />
            <FileInput variantClass="file-input-success" />
            <FileInput variantClass="file-input-warning" />
            <FileInput variantClass="file-input-error" />
          </div>

          <FileInput disabled />
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Filter</h2>
        <div class="space-y-6">
          {/* Form-based filter with reset button and radio options */}
          <Filter>
            <input class="btn btn-square" type="reset" value="×" />
            <input class="btn" type="radio" name="frameworks" aria-label="Svelte" />
            <input class="btn" type="radio" name="frameworks" aria-label="Vue" />
            <input class="btn" type="radio" name="frameworks" aria-label="React" />
          </Filter>

          {/* Div-based filter using filter-reset alternative */}
          <Filter asDiv>
            <input class="btn filter-reset" type="radio" name="metaframeworks" aria-label="All" />
            <input class="btn" type="radio" name="metaframeworks" aria-label="Sveltekit" />
            <input class="btn" type="radio" name="metaframeworks" aria-label="Nuxt" />
            <input class="btn" type="radio" name="metaframeworks" aria-label="Next.js" />
          </Filter>

          {/* Checkbox variant inside a standard form (multiple choices) */}
          <form>
            <input class="btn" type="checkbox" name="frameworks" aria-label="Svelte" />
            <input class="btn" type="checkbox" name="frameworks" aria-label="Vue" />
            <input class="btn" type="checkbox" name="frameworks" aria-label="React" />
            <input class="btn btn-square" type="reset" value="×" />
          </form>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Dropdown (details/summary)</h2>
        <div class="space-y-4">
          <details class="dropdown mb-8">
            <summary class="m-1 btn">open or close</summary>
            <ul class="p-2 shadow-sm menu dropdown-content z-1 bg-base-100 rounded-box w-52">
              <li><button>Item 1</button></li>
              <li><button>Item 2</button></li>
            </ul>
          </details>

          <div class="dropdown mb-8">
            <div tabindex={0} role="button" class="m-1 btn">Click to open</div>
            <ul tabindex={-1} class="p-2 shadow-sm menu dropdown-content z-1 bg-base-100 rounded-box w-52">
              <li><button>Item 1</button></li>
              <li><button>Item 2</button></li>
            </ul>
          </div>

          <div class="dropdown dropdown-hover mb-8">
            <div tabindex={0} role="button" class="m-1 btn">Hover</div>
            <ul tabindex={-1} class="p-2 shadow-sm menu dropdown-content z-1 bg-base-100 rounded-box w-52">
              <li><button>Item 1</button></li>
              <li><button>Item 2</button></li>
            </ul>
          </div>

          <div class="dropdown dropdown-open mb-8">
            <div tabindex={0} role="button" class="m-1 btn">Open</div>
            <ul tabindex={-1} class="p-2 shadow-sm menu dropdown-content z-1 bg-base-100 rounded-box w-52">
              <li><button>Item 1</button></li>
              <li><button>Item 2</button></li>
            </ul>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Drawer sidebar</h2>
        <div class="space-y-6">
          <Drawer class="drawer h-56 rounded overflow-hidden">
            <DrawerToggle id="my-drawer-1" />
            <DrawerContent class="flex flex-col items-center justify-center">
              <label for="my-drawer-1" class="btn drawer-button">Open drawer</label>
            </DrawerContent>
            <DrawerSide class="drawer-side z-1002">
              <DrawerOverlay htmlFor="my-drawer-1" aria-label="close sidebar" />
              <ul class="menu p-4 w-60 md:w-80 min-h-full bg-base-200">
                <li><button>Sidebar Item 1</button></li>
                <li><button>Sidebar Item 2</button></li>
              </ul>
            </DrawerSide>
          </Drawer>

          <Drawer class="drawer lg:drawer-open h-56 rounded overflow-hidden">
            <DrawerToggle id="my-drawer-3" />
            <DrawerContent class="flex flex-col items-center justify-center">
              <label for="my-drawer-3" class="btn drawer-button lg:hidden">Open drawer</label>
            </DrawerContent>
            <DrawerSide class="drawer-side max-lg:z-1002">
              <DrawerOverlay htmlFor="my-drawer-3" aria-label="close sidebar" />
              <ul class="menu p-4 w-60 md:w-80 min-h-full bg-base-200">
                <li><button>Sidebar Item 1</button></li>
                <li><button>Sidebar Item 2</button></li>
              </ul>
            </DrawerSide>
          </Drawer>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Accordion — details (searchable)</h2>
        <Accordion type="details">
          <AccordionItem title="How do I create an account?" defaultOpen>
            Click the "Sign Up" button in the top right corner and follow the registration process.
          </AccordionItem>
          <AccordionItem title="I forgot my password. What should I do?">
            Click on "Forgot Password" on the login page and follow the instructions sent to your email.
          </AccordionItem>
          <AccordionItem title="How do I update my profile information?">
            Go to "My Account" settings and select "Edit Profile" to make changes.
          </AccordionItem>
        </Accordion>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Accordion — arrow and plus modifiers</h2>
        <Accordion name="demo-acc-2">
          <AccordionItem title="With arrow" arrow defaultOpen />
          <AccordionItem title="With plus" plus />
          <AccordionItem title="Regular" />
        </Accordion>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Accordion — joined</h2>
        <div class="join join-vertical bg-base-100">
          <div class="join-item">
            <Accordion name="demo-acc-3">
              <AccordionItem title="First" arrow defaultOpen />
              <AccordionItem title="Second" />
              <AccordionItem title="Third" />
            </Accordion>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Collapse — focus</h2>
        <Collapse>
          <CollapseTitle class="font-semibold">How do I create an account?</CollapseTitle>
          <CollapseContent class="text-sm">Click the "Sign Up" button in the top right corner and follow the registration process.</CollapseContent>
        </Collapse>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Collapse — checkbox</h2>
        <Collapse>
          <input type="checkbox" />
          <CollapseTitle class="font-semibold">How do I create an account?</CollapseTitle>
          <CollapseContent class="text-sm">Click the "Sign Up" button in the top right corner and follow the registration process.</CollapseContent>
        </Collapse>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Collapse — details & summary</h2>
        <details class="collapse" tabindex={0}>
          <summary class="collapse-title font-semibold">How do I create an account?</summary>
          <div class="collapse-content text-sm">Click the "Sign Up" button in the top right corner and follow the registration process.</div>
        </details>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Collapse — arrow and plus</h2>
        <Collapse class="collapse-arrow">
          <CollapseTitle class="font-semibold">How do I create an account?</CollapseTitle>
          <CollapseContent class="text-sm">Click the "Sign Up" button in the top right corner and follow the registration process.</CollapseContent>
        </Collapse>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Collapse — force open / close</h2>
        <div class="space-y-4">
          <div class="collapse collapse-open bg-base-100 border border-base-300">
            <div class="collapse-title font-semibold">I have collapse-open</div>
            <div class="collapse-content text-sm">This content is forced open by the class.</div>
          </div>

          <div class="collapse collapse-close bg-base-100 border border-base-300">
            <div class="collapse-title font-semibold">I have collapse-close</div>
            <div class="collapse-content text-sm">This content is forced closed by the class.</div>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Alerts</h2>
        <div class="space-y-4">
          <Alert color="info">This is an info alert — useful for neutral notes.</Alert>
          <Alert color="success" soft>Success! Your operation completed.</Alert>
          <Alert color="warning" outline>Warning: Please double-check your inputs.</Alert>
          <Alert color="error" dash>Danger: An error occurred.</Alert>
          <Alert vertical class="gap-2">
            <span class="font-bold">Note</span>
            <span>Vertical layout supported for label/value pairs.</span>
          </Alert>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Avatars</h2>
        <div class="space-y-4">
          <div class="flex items-center gap-4">
            <Avatar src="https://img.daisyui.com/images/profile/demo/batperson@192.webp" size="xl" />
            <Avatar src="https://img.daisyui.com/images/profile/demo/superperson@192.webp" size="lg" />
            <Avatar src="https://img.daisyui.com/images/profile/demo/superperson@192.webp" size="md" />
            <Avatar src="https://img.daisyui.com/images/profile/demo/superperson@192.webp" size="sm" />
          </div>

          <div class="flex items-center gap-4">
            <Avatar src="https://img.daisyui.com/images/profile/demo/yellingwoman@192.webp" size="lg" rounded="xl" />
            <Avatar src="https://img.daisyui.com/images/profile/demo/yellingcat@192.webp" size="lg" rounded="full" />
          </div>

          <div>
            <Avatar placeholder="D" size="xl" />
            <Avatar placeholder="AI" size="sm" class="ml-3" />
          </div>

          <div>
            <AvatarGroup>
              <Avatar src="https://img.daisyui.com/images/profile/demo/batperson@192.webp" size="md" />
              <Avatar src="https://img.daisyui.com/images/profile/demo/spiderperson@192.webp" size="md" />
              <Avatar src="https://img.daisyui.com/images/profile/demo/averagebulk@192.webp" size="md" />
              <Avatar placeholder="+99" size="md" />
            </AvatarGroup>
          </div>

          <div class="flex items-center gap-4">
            <div class="avatar">
              <div class="w-24 rounded-full ring-2 ring-primary ring-offset-base-100 ring-offset-2">
                <img src="https://img.daisyui.com/images/profile/demo/spiderperson@192.webp" />
              </div>
            </div>

            <Avatar src="https://img.daisyui.com/images/profile/demo/gordon@192.webp" size="lg" online />
            <Avatar src="https://img.daisyui.com/images/profile/demo/idiotsandwich@192.webp" size="lg" offline />
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Badges</h2>
        <div class="space-y-4">
          <div class="flex gap-2 items-center">
            <Badge>Default</Badge>
            <Badge color="primary">Primary</Badge>
            <Badge color="secondary">Secondary</Badge>
            <Badge color="accent">Accent</Badge>
            <Badge color="info">Info</Badge>
            <Badge color="success">Success</Badge>
            <Badge color="warning">Warning</Badge>
            <Badge color="error">Error</Badge>
          </div>

          <div class="flex gap-2 items-center">
            <Badge size="xs">XS</Badge>
            <Badge size="sm">SM</Badge>
            <Badge size="md">MD</Badge>
            <Badge size="lg">LG</Badge>
            <Badge size="xl">XL</Badge>
          </div>

          <div class="flex gap-2 items-center">
            <Badge color="primary" soft>Soft</Badge>
            <Badge color="primary" outline>Outline</Badge>
            <Badge color="primary" dash>Dash</Badge>
            <Badge color="primary" ghost>Ghost</Badge>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Breadcrumbs</h2>
        <div>
          <Breadcrumbs class="text-sm">
            <BreadcrumbItem>
              <span class="hover:underline cursor-pointer inline-flex gap-2 items-center">Home</span>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <span class="hover:underline cursor-pointer inline-flex gap-2 items-center">Documents</span>
            </BreadcrumbItem>
            <BreadcrumbItem>
              Add Document
            </BreadcrumbItem>
          </Breadcrumbs>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Buttons</h2>
        <div class="space-y-4">
          <div class="flex flex-wrap gap-2">
            <Button>Default</Button>
            <Button class="btn-neutral">Neutral</Button>
            <Button class="btn-primary">Primary</Button>
            <Button class="btn-secondary">Secondary</Button>
            <Button class="btn-accent">Accent</Button>
            <Button class="btn-info">Info</Button>
            <Button class="btn-success">Success</Button>
            <Button class="btn-warning">Warning</Button>
            <Button class="btn-error">Error</Button>
          </div>

          <div class="flex flex-wrap gap-2 items-center">
            <Button class="btn btn-xs">Xsmall</Button>
            <Button class="btn btn-sm">Small</Button>
            <Button class="btn">Medium</Button>
            <Button class="btn btn-lg">Large</Button>
            <Button class="btn btn-xl">Xlarge</Button>
          </div>

          <div class="flex flex-wrap gap-2 items-center">
            <Button class="btn btn-soft">Soft</Button>
            <Button class="btn btn-outline">Outline</Button>
            <Button class="btn btn-dash">Dash</Button>
            <Button class="btn btn-ghost">Ghost</Button>
            <Button class="btn btn-link">Link</Button>
          </div>

          <div class="flex gap-2 items-center">
            <Button class="btn btn-wide">Wide</Button>
            <Button class="btn btn-block">Block</Button>
            <Button class="btn btn-square">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="size-[1.2em]"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" /></svg>
            </Button>
            <Button class="btn btn-circle">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="size-[1.2em]"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" /></svg>
            </Button>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Cards</h2>
        <div class="space-y-6">
          <div class="card w-96 bg-base-100 shadow-sm">
            <CardFigure>
              <img src="https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp" alt="Shoes" />
            </CardFigure>
            <CardBody>
              <CardTitle>Card Title</CardTitle>
              <p>A card component has a figure, a body part, and inside body there are title and actions parts</p>
              <div class="justify-end card-actions">
                <button class="btn btn-primary">Buy Now</button>
              </div>
            </CardBody>
          </div>

          <div class="card w-96 bg-base-100 shadow-sm image-full">
            <CardFigure>
              <img src="https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp" alt="Shoes" />
            </CardFigure>
            <CardBody>
              <CardTitle>Image full</CardTitle>
              <p>Image used as background (image-full)</p>
              <div class="justify-end card-actions">
                <button class="btn btn-primary">Buy Now</button>
              </div>
            </CardBody>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Hover Gallery</h2>
        <div class="space-y-6">
          <div class="flex justify-center not-prose">
            <div class="grid *:[grid-area:1/1] rounded-box overflow-hidden">
              <HoverGallery class="max-w-60">
                <img src="https://img.daisyui.com/images/stock/daisyui-hat-1.webp" alt="hover 1" />
                <img src="https://img.daisyui.com/images/stock/daisyui-hat-2.webp" alt="hover 2" />
                <img src="https://img.daisyui.com/images/stock/daisyui-hat-3.webp" alt="hover 3" />
                <img src="https://img.daisyui.com/images/stock/daisyui-hat-4.webp" alt="hover 4" />
              </HoverGallery>

              <div class="grid grid-cols-3 pointer-events-none font-mono *:to-black/10 *:via-transparent *:from-white/10 *:bg-linear-80 *:grid *:place-content-center text-white text-shadow-lg">
                <div>2</div>
                <div>3</div>
                <div>4</div>
              </div>
            </div>
          </div>

          <div class="card card-sm bg-base-200 max-w-60 shadow">
            <HoverGallery class="hover-gallery">
              <img src="https://img.daisyui.com/images/stock/daisyui-hat-1.webp" alt="hat 1" />
              <img src="https://img.daisyui.com/images/stock/daisyui-hat-2.webp" alt="hat 2" />
              <img src="https://img.daisyui.com/images/stock/daisyui-hat-3.webp" alt="hat 3" />
              <img src="https://img.daisyui.com/images/stock/daisyui-hat-4.webp" alt="hat 4" />
            </HoverGallery>
            <div class="card-body">
              <h2 class="card-title flex justify-between">
                daisyUI Hat
                <span class="font-normal">$25</span>
              </h2>
              <p>High Quality classic cap hat with stitch logo</p>
            </div>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Text input</h2>
        <div class="space-y-6">
          <div>
            <Input placeholder="Type here" />
          </div>

          <div class="grid gap-4 w-xs">
            <label class="input">
              <svg class="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></g></svg>
              <input type="search" class="grow" placeholder="Search" />
              <kbd class="kbd kbd-sm">⌘</kbd>
              <kbd class="kbd kbd-sm">K</kbd>
            </label>

            <label class="input">
              <svg class="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5" fill="none" stroke="currentColor"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path></g></svg>
              <input type="text" class="grow" placeholder="index.php" />
            </label>

            <label class="input">
              Path
              <input type="text" class="grow" placeholder="src/app/" />
              <span class="badge badge-neutral badge-xs">Optional</span>
            </label>
          </div>

          <div>
            <input type="text" placeholder="Type here" class="input input-ghost" />
          </div>

          <fieldset class="fieldset w-xs">
            <legend class="fieldset-legend">What is your name?</legend>
            <input type="text" class="input" placeholder="Type here" />
            <p class="label">Optional</p>
          </fieldset>

          <div class="grid gap-4 w-xs">
            <input type="text" placeholder="neutral" class="input input-neutral" />
            <input type="text" placeholder="Primary" class="input input-primary" />
            <input type="text" placeholder="Secondary" class="input input-secondary" />
            <input type="text" placeholder="Accent" class="input input-accent" />
            <input type="text" placeholder="Info" class="input input-info" />
            <input type="text" placeholder="Success" class="input input-success" />
            <input type="text" placeholder="Warning" class="input input-warning" />
            <input type="text" placeholder="Error" class="input input-error" />
          </div>

          <div class="grid gap-4 w-xs">
            <input type="text" placeholder="Xsmall" class="input input-xs" />
            <input type="text" placeholder="Small" class="input input-sm" />
            <input type="text" placeholder="Medium" class="input input-md" />
            <input type="text" placeholder="Large" class="input input-lg" />
            <input type="text" placeholder="Xlarge" class="input input-xl" />
          </div>

          <div>
            <input type="text" placeholder="You can't touch this" class="input" disabled />
          </div>

          <div>
            <input type="text" class="input" placeholder="Which browser do you use" list="browsers" />
            <datalist id="browsers">
              <option value="Chrome" />
              <option value="Firefox" />
              <option value="Safari" />
              <option value="Opera" />
              <option value="Edge" />
            </datalist>
          </div>

          <div class="grid gap-4 w-xs">
            <input type="date" class="input" />
            <input type="time" class="input" />
            <input type="datetime-local" class="input" />
          </div>

          <form class="w-full max-w-xs">
            <label class="input validator">
              <svg class="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5" fill="none" stroke="currentColor"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></g></svg>
              <input type="text" required placeholder="Username" pattern="[A-Za-z][A-Za-z0-9\-]*" minlength={3} maxlength={30} title="Only letters, numbers or dash" />
            </label>
            <p class="validator-hint">Must be 3 to 30 characters containing only letters, numbers or dash</p>
          </form>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Divider</h2>
        <div class="space-y-4">
          <div class="flex flex-col w-full">
            <div class="grid h-20 card bg-base-300 rounded-box place-items-center">content</div>
            <Divider>OR</Divider>
            <div class="grid h-20 card bg-base-300 rounded-box place-items-center">content</div>
          </div>

          <div class="flex w-full">
            <div class="grid h-20 grow card bg-base-300 rounded-box place-items-center">content</div>
            <Divider class="divider-horizontal">OR</Divider>
            <div class="grid h-20 grow card bg-base-300 rounded-box place-items-center">content</div>
          </div>

          <div class="flex flex-col w-full">
            <div class="grid h-20 card bg-base-300 rounded-box place-items-center">content</div>
            <Divider />
            <div class="grid h-20 card bg-base-300 rounded-box place-items-center">content</div>
          </div>

          <div class="flex flex-col w-full">
            <div class="divider">Default</div>
            <Divider class="divider-neutral">Neutral</Divider>
            <Divider class="divider-primary">Primary</Divider>
            <Divider class="divider-secondary">Secondary</Divider>
            <Divider class="divider-accent">Accent</Divider>
            <Divider class="divider-success">Success</Divider>
            <Divider class="divider-warning">Warning</Divider>
            <Divider class="divider-info">Info</Divider>
            <Divider class="divider-error">Error</Divider>
          </div>

          <div class="flex flex-col w-full">
            <Divider class="divider-start">Start</Divider>
            <Divider>Default</Divider>
            <Divider class="divider-end">End</Divider>
          </div>

          <div class="flex w-full justify-center h-52 gap-4">
            <Divider class="divider-horizontal divider-start">Start</Divider>
            <Divider class="divider-horizontal">Default</Divider>
            <Divider class="divider-horizontal divider-end">End</Divider>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Dock (bottom navigation)</h2>
        <div class="space-y-6">
          <div class="bg-base-300 rounded-box w-full max-w-sm pt-8">
            <Dock class="relative border border-base-300">
              <button>
                <svg class="size-[1.2em]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="currentColor" stroke-linejoin="miter" stroke-linecap="butt"><polyline points="1 11 12 2 23 11" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="2"></polyline><path d="m5,13v7c0,1.105.895,2,2,2h10c1.105,0,2-.895,2-2v-7" fill="none" stroke="currentColor" stroke-linecap="square" stroke-miterlimit="10" stroke-width="2"></path><line x1="12" y1="22" x2="12" y2="18" fill="none" stroke="currentColor" stroke-linecap="square" stroke-miterlimit="10" stroke-width="2"></line></g></svg>
                <span class="dock-label">Home</span>
              </button>
              <button class="dock-active">
                <svg class="size-[1.2em]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="currentColor" stroke-linejoin="miter" stroke-linecap="butt"><polyline points="3 14 9 14 9 17 15 17 15 14 21 14" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="2"></polyline><rect x="3" y="3" width="18" height="18" rx="2" ry="2" fill="none" stroke="currentColor" stroke-linecap="square" stroke-miterlimit="10" stroke-width="2"></rect></g></svg>
                <span class="dock-label">Inbox</span>
              </button>
              <button>
                <svg class="size-[1.2em]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="currentColor" stroke-linejoin="miter" stroke-linecap="butt"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-linecap="square" stroke-miterlimit="10" stroke-width="2"></circle><path d="m22,13.25v-2.5l-2.318-.966c-.167-.581-.395-1.135-.682-1.654l.954-2.318-1.768-1.768-2.318.954c-.518-.287-1.073-.515-1.654-.682l-.966-2.318h-2.5l-.966,2.318c-.581.167-1.135.395-1.654.682l-2.318-.954-1.768,1.768.954,2.318c-.287.518-.515,1.073-.682,1.654l-2.318.966v2.5l2.318.966c.167.581.395,1.135.682,1.654l-.954,2.318,1.768,1.768,2.318-.954c.518.287,1.073.515,1.654.682l.966,2.318h2.5l.966-2.318c.581-.167,1.135-.395,1.654-.682l2.318.954,1.768-1.768-.954-2.318c.287-.518.515-1.073.682-1.654l2.318-.966Z" fill="none" stroke="currentColor" stroke-linecap="square" stroke-miterlimit="10" stroke-width="2"></path></g></svg>
                <span class="dock-label">Settings</span>
              </button>
            </Dock>
          </div>

          <div class="bg-base-300 rounded-box w-full max-w-sm pt-8">
            <Dock class="dock-xs relative border border-base-300">
              <button></button>
              <button class="dock-active"></button>
              <button></button>
            </Dock>
          </div>

          <div class="bg-neutral rounded-box w-full max-w-sm pt-8">
            <Dock class="relative bg-neutral text-neutral-content">
              <button>
                <span class="dock-label">Home</span>
              </button>
              <button class="dock-active">
                <span class="dock-label">Inbox</span>
              </button>
              <button>
                <span class="dock-label">Settings</span>
              </button>
            </Dock>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Carousel — snap to start (default)</h2>
        <Carousel class="rounded-box">
          <CarouselItem>
            <img src="https://img.daisyui.com/images/stock/photo-1559703248-dcaaec9fab78.webp" alt="Carousel slider" />
          </CarouselItem>
          <CarouselItem>
            <img src="https://img.daisyui.com/images/stock/photo-1565098772267-60af42b81ef2.webp" alt="Carousel slider" />
          </CarouselItem>
          <CarouselItem>
            <img src="https://img.daisyui.com/images/stock/photo-1572635148818-ef6fd45eb394.webp" alt="Carousel slider" />
          </CarouselItem>
          <CarouselItem>
            <img src="https://img.daisyui.com/images/stock/photo-1494253109108-2e30c049369b.webp" alt="Carousel slider" />
          </CarouselItem>
        </Carousel>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Carousel — with indicator buttons</h2>
        <div class="w-full">
          <div id="item1" class="w-full carousel-item">
            <img src="https://img.daisyui.com/images/stock/photo-1625726411847-8cbb60cc71e6.webp" class="w-full" alt="Gallery" />
          </div>
          <div id="item2" class="w-full carousel-item">
            <img src="https://img.daisyui.com/images/stock/photo-1609621838510-5ad474b7d25d.webp" class="w-full" alt="Gallery" />
          </div>
          <div id="item3" class="w-full carousel-item">
            <img src="https://img.daisyui.com/images/stock/photo-1414694762283-acccc27bca85.webp" class="w-full" alt="Gallery" />
          </div>
          <div id="item4" class="w-full carousel-item">
            <img src="https://img.daisyui.com/images/stock/photo-1665553365602-b2fb8e5d1707.webp" class="w-full" alt="Gallery" />
          </div>
        </div>
        <div class="flex justify-center w-full py-2 gap-2">
          <a href="#item1" class="btn btn-xs">1</a>
          <a href="#item2" class="btn btn-xs">2</a>
          <a href="#item3" class="btn btn-xs">3</a>
          <a href="#item4" class="btn btn-xs">4</a>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Countdown</h2>
        <div class="space-y-4">
          <div>
            <Countdown value={counter()} />
          </div>

          <div>
            <Countdown value={10} digits={2} class="font-mono text-6xl" />
          </div>

          <div class="font-mono text-2xl">
            <Countdown value={1} />h
            <Countdown value={24} />m
            <Countdown value={counter()} />s
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Chat — basic</h2>
        <div class="space-y-4">
          <Chat>
            <ChatBubble>It's over Anakin, <br/>I have the high ground.</ChatBubble>
          </Chat>

          <Chat position="end">
            <ChatBubble>You underestimate my power!</ChatBubble>
          </Chat>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Chat — with image, header and footer</h2>
        <div class="space-y-4">
          <Chat>
            <ChatImage class="avatar">
              <div class="w-10 rounded-full">
                <img alt="Kenobi" src="https://img.daisyui.com/images/profile/demo/kenobee@192.webp" />
              </div>
            </ChatImage>
            <ChatHeader>
              Obi-Wan Kenobi
              <time class="text-xs opacity-50">12:45</time>
            </ChatHeader>
            <ChatBubble>You were the Chosen One!</ChatBubble>
            <ChatFooter class="opacity-50">Delivered</ChatFooter>
          </Chat>

          <Chat position="end">
            <ChatImage class="avatar">
              <div class="w-10 rounded-full">
                <img alt="Anakin" src="https://img.daisyui.com/images/profile/demo/anakeen@192.webp" />
              </div>
            </ChatImage>
            <ChatHeader>
              Anakin
              <time class="text-xs opacity-50">12:46</time>
            </ChatHeader>
            <ChatBubble>I hate you!</ChatBubble>
            <ChatFooter class="opacity-50">Seen at 12:46</ChatFooter>
          </Chat>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Checkboxes</h2>
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <Checkbox checked class="" />
            <label>Default</label>
          </div>

          <div class="flex items-center gap-3">
            <Checkbox size="xs" checked />
            <Checkbox size="sm" checked />
            <Checkbox size="md" checked />
            <Checkbox size="lg" checked />
            <Checkbox size="xl" checked />
          </div>

          <div class="flex items-center gap-3">
            <Checkbox color="checkbox-primary" checked />
            <Checkbox color="checkbox-secondary" checked />
            <Checkbox color="checkbox-accent" checked />
            <Checkbox color="checkbox-info" checked />
            <Checkbox color="checkbox-success" checked />
            <Checkbox color="checkbox-warning" checked />
            <Checkbox color="checkbox-error" checked />
          </div>

          <div class="flex items-center gap-3">
            <Checkbox disabled />
            <label class="opacity-60">Disabled</label>
          </div>

          <div class="flex items-center gap-3">
            <Checkbox indeterminate />
            <label>Indeterminate (JS-controlled)</label>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Diff</h2>
        <div class="space-y-6">
          <Diff>
            <DiffItem1>
              <img alt="daisy" src="https://img.daisyui.com/images/stock/photo-1560717789-0ac7c58ac90a.webp" />
            </DiffItem1>
            <DiffItem2>
              <img alt="daisy" src="https://img.daisyui.com/images/stock/photo-1560717789-0ac7c58ac90a-blur.webp" />
            </DiffItem2>
            <DiffResizer />
          </Diff>

          <Diff>
            <DiffItem1>
              <div class="bg-primary text-primary-content text-4xl lg:text-9xl font-black grid place-content-center">DAISY</div>
            </DiffItem1>
            <DiffItem2>
              <div class="bg-base-200 text-4xl lg:text-9xl font-black grid place-content-center">DAISY</div>
            </DiffItem2>
            <DiffResizer />
          </Diff>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">FAB / Speed Dial</h2>
        <div class="space-y-6">
          <div class="h-54">
            <Fab class="fab absolute z-1">
              <div tabindex={0} role="button" class="btn btn-lg btn-circle btn-primary">F</div>
              <button class="btn btn-lg btn-circle">A</button>
              <button class="btn btn-lg btn-circle">B</button>
              <button class="btn btn-lg btn-circle">C</button>
            </Fab>
          </div>

          <div class="h-54">
            <Fab class="fab fab-flower absolute z-1">
              <div tabindex={0} role="button" class="btn btn-lg btn-circle btn-success">F</div>
              <FabMainAction>
                <button class="btn btn-circle btn-lg">M</button>
              </FabMainAction>
              <button class="btn btn-lg btn-circle">A</button>
              <button class="btn btn-lg btn-circle">B</button>
              <button class="btn btn-lg btn-circle">C</button>
              <button class="btn btn-lg btn-circle">D</button>
            </Fab>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="text-xl font-semibold mb-2">Footer</h2>
        <div class="space-y-6">
          <Footer class="p-10 footer sm:footer-horizontal bg-neutral text-neutral-content rounded">
            <nav>
              <h6 class="footer-title">Services</h6>
              <button class="link link-hover">Branding</button>
              <button class="link link-hover">Design</button>
              <button class="link link-hover">Marketing</button>
              <button class="link link-hover">Advertisement</button>
            </nav>
            <nav>
              <h6 class="footer-title">Company</h6>
              <button class="link link-hover">About us</button>
              <button class="link link-hover">Contact</button>
              <button class="link link-hover">Jobs</button>
              <button class="link link-hover">Press kit</button>
            </nav>
            <nav>
              <h6 class="footer-title">Legal</h6>
              <button class="link link-hover">Terms of use</button>
              <button class="link link-hover">Privacy policy</button>
              <button class="link link-hover">Cookie policy</button>
            </nav>
          </Footer>

          <Footer class="p-10 footer sm:footer-horizontal bg-base-200 text-base-content rounded">
            <aside>
              <svg width="50" height="50" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" class="fill-current"><path d="M22.672 15.226l-2.432.811.841 2.515c.33 1.019-.209 2.127-1.23 2.456-1.15.325-2.148-.321-2.463-1.226l-.84-2.518-5.013 1.677.84 2.517c.391 1.203-.434 2.542-1.831 2.542-.88 0-1.601-.564-1.86-1.314l-.842-2.516-2.431.809c-1.135.328-2.145-.317-2.463-1.229-.329-1.018.211-2.127 1.231-2.456l2.432-.809-1.621-4.823-2.432.808c-1.355.384-2.558-.59-2.558-1.839 0-.817.509-1.582 1.327-1.846l2.433-.809-.842-2.515c-.33-1.02.211-2.129 1.232-2.458 1.02-.329 2.13.209 2.461 1.229l.842 2.515 5.011-1.677-.839-2.517c-.403-1.238.484-2.553 1.843-2.553.819 0 1.585.509 1.85 1.326l.841 2.517 2.431-.81c1.02-.33 2.131.211 2.461 1.229.332 1.018-.21 2.126-1.23 2.456l-2.433.809 1.622 4.823 2.433-.809c1.242-.401 2.557.484 2.557 1.838 0 .819-.51 1.583-1.328 1.847m-8.992-6.428l-5.01 1.675 1.619 4.828 5.011-1.674-1.62-4.829z"></path></svg>
              <p>ACME Industries Ltd.<br/>Providing reliable tech since 1992</p>
            </aside>
            <nav>
              <h6 class="footer-title">Services</h6>
              <button class="link link-hover">Branding</button>
              <button class="link link-hover">Design</button>
              <button class="link link-hover">Marketing</button>
              <button class="link link-hover">Advertisement</button>
            </nav>
            <nav>
              <h6 class="footer-title">Company</h6>
              <button class="link link-hover">About us</button>
              <button class="link link-hover">Contact</button>
              <button class="link link-hover">Jobs</button>
              <button class="link link-hover">Press kit</button>
            </nav>
            <nav>
              <h6 class="footer-title">Legal</h6>
              <button class="link link-hover">Terms of use</button>
              <button class="link link-hover">Privacy policy</button>
              <button class="link link-hover">Cookie policy</button>
            </nav>
          </Footer>
        </div>
      </section>
    </div>
  );
};

export default Components;
