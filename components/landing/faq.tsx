import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import * as motion from "motion/react-client";

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export function FaqsSection() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10">
      <div className="space-y-2 flex flex-col items-center" id="faq">
        <p className="text-amber-500 text-sm tracking-widest font-mono hover:underline">
          FAQs
        </p>
        <p className="text-zinc-50 text-center text-md sm:text-xl md:text-3xl tracking-tighter">
          Frequently asked questions
        </p>
      </div>

      <Accordion
        className="-space-y-px w-full rounded-lg bg-card border-none "
        collapsible
        defaultValue="item-1"
        type="single"
      >
        {questions.map((item, i) => (
          <motion.div
            key={item.id}
            variants={itemVariants}
            initial="hidden"
            whileInView="show"
          >
            <AccordionItem
              className="relative border-y-[2px] first:rounded-t-lg first:border-t last:rounded-b-lg last:border-b text-f"
              value={item.id}
            >
              <AccordionTrigger className="px-4 py-4 text-[15px] leading-6 hover:no-underline text-foreground [&[data-state=open]>svg]:rotate-180">
                {item.title}
              </AccordionTrigger>
              <motion.div>
                <AccordionContent className="px-4 pb-4 text-muted-foreground">
                  <motion.div
                    initial={{ opacity: 0, y: -20, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{
                      opacity: 0,
                      y: -20,
                    }}
                    transition={{
                      duration: 0.3,
                      delay: 0.1,
                      ease: [0.34, 1.56, 0.64, 1],
                    }}
                  >
                    {item.content}
                  </motion.div>
                </AccordionContent>
              </motion.div>
            </AccordionItem>
          </motion.div>
        ))}
      </Accordion>
    </div>
  );
}

const questions = [
  {
    id: "item-1",
    title: "What does Glyph do?",
    content:
      "It turns a prompt or your own notes into a slide deck. You review and edit the outline first, then Glyph builds the slides.",
  },
  {
    id: "item-2",
    title: "Is it free?",
    content:
      "Glyph has no payments. You use your own API keys and pay the AI providers directly for what you use.",
  },
  {
    id: "item-3",
    title: "Which API keys do I need?",
    content:
      "An OpenRouter key for text. A Replicate key is optional and only needed for AI images.",
  },
  {
    id: "item-4",
    title: "Where are my keys stored?",
    content:
      "Only in your browser. With each request they pass through our server to the AI provider, and are never saved or logged.",
  },
  {
    id: "item-5",
    title: "Which AI models can I use?",
    content:
      "You pick the model in API settings: DeepSeek, GPT, Claude, Kimi or a free Nemotron model for text, and Nano Banana, Flux, Seedream or GPT Image for images.",
  },
  {
    id: "item-6",
    title: "Do I need a Replicate key?",
    content:
      "Only for AI images. Without one, pick placeholder images in the outline step.",
  },
  {
    id: "item-7",
    title: "Can I edit the deck?",
    content:
      "Yes. In the outline you can change headings, points and layouts, and reorder, add or remove slides. Then edit every slide in the editor.",
  },
  {
    id: "item-8",
    title: "Do I need an account?",
    content:
      "No. Without one, your decks are saved in your browser. Sign in to keep them in the cloud.",
  },
];
