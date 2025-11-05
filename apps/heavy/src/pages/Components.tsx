import { Component } from "solid-js";
import { Accordion, AccordionItem } from "components";

export const Components: Component = () => {
  return (
    <div>
      <h1 class="text-2xl font-bold mb-4">Components showcase</h1>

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
    </div>
  );
};

export default Components;
