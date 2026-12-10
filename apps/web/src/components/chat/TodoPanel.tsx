import { useGT } from "gt-react";
import { ListTodoIcon, PlusIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "~/lib/utils";
import { textDirection } from "~/textDirection";
import { openTodoCount, useTodoStore, type TodoItem } from "../../todoStore";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";

/**
 * The user's own to-do list in the right panel. Every thread shares the same
 * store, so the list reads the same wherever it is opened.
 */
export function TodoPanel() {
  const gt = useGT();
  const items = useTodoStore((state) => state.items);
  const add = useTodoStore((state) => state.add);
  const toggle = useTodoStore((state) => state.toggle);
  const remove = useTodoStore((state) => state.remove);
  const clearCompleted = useTodoStore((state) => state.clearCompleted);
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const open = openTodoCount(items);
  const completed = items.length - open;
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- moves focus into the add field when the panel mounts
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  // Completed rows settle to the bottom; the sort is stable, so each group keeps its order.
  const ordered = [...items].sort((left, right) => Number(left.done) - Number(right.done));

  const submitDraft = () => {
    if (add(draft) === null) return;
    setDraft("");
    inputRef.current?.focus();
  };

  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="todo-panel">
      <form
        className="flex shrink-0 items-center gap-1.5 px-2 pt-2 pb-1"
        onSubmit={(event) => {
          event.preventDefault();
          submitDraft();
        }}
      >
        <Input
          aria-label={gt`New to-do`}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={gt`Add a to-do`}
          ref={inputRef}
          size="sm"
          value={draft}
        />
        <Button
          aria-label={gt`Add to-do`}
          disabled={draft.trim().length === 0}
          size="icon-xs"
          type="submit"
          variant="ghost"
        >
          <PlusIcon />
        </Button>
      </form>

      {items.length === 0 ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1.5 px-6 pb-10 text-center">
          <ListTodoIcon className="size-5 text-muted-foreground/60" />
          <p className="text-xs text-muted-foreground">{gt`Nothing to do yet.`}</p>
          <p className="text-2xs text-muted-foreground/70">
            {gt`Saved on this device and shared by every thread.`}
          </p>
        </div>
      ) : (
        <>
          <ScrollArea className="min-h-0 flex-1" scrollFade>
            <ul aria-label={gt`To-dos`} className="m-0 flex list-none flex-col gap-0.5 p-1.5">
              {ordered.map((item) => (
                <TodoRow
                  item={item}
                  key={item.id}
                  onRemove={() => remove(item.id)}
                  onToggle={() => toggle(item.id)}
                />
              ))}
            </ul>
          </ScrollArea>
          <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-border/60 px-2.5 py-1.5">
            <span className="font-medium text-2xs text-muted-foreground tabular-nums">
              {completed > 0 ? gt`${{ open }} open, ${{ completed }} done` : gt`${{ open }} open`}
            </span>
            {completed > 0 ? (
              <Button onClick={clearCompleted} size="micro" variant="ghost-muted">
                {gt`Clear completed`}
              </Button>
            ) : null}
          </footer>
        </>
      )}
    </div>
  );
}

function TodoRow(props: {
  readonly item: TodoItem;
  readonly onToggle: () => void;
  readonly onRemove: () => void;
}) {
  const gt = useGT();
  const { item } = props;
  return (
    <li className="group/todo-row flex items-start gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-accent/50">
      <Checkbox
        aria-label={gt`Toggle to-do`}
        checked={item.done}
        className="mt-0.5"
        onCheckedChange={props.onToggle}
      />
      <span
        className={cn(
          "min-w-0 flex-1 break-words text-xs leading-4",
          item.done && "text-muted-foreground line-through",
        )}
        dir={textDirection(item.text)}
      >
        {item.text}
      </span>
      <span
        className={cn(
          "pointer-coarse:opacity-100 opacity-0 transition-opacity",
          "group-focus-within/todo-row:opacity-100 group-hover/todo-row:opacity-100",
          "focus-within:opacity-100",
        )}
      >
        <Button
          aria-label={gt`Delete to-do`}
          onClick={props.onRemove}
          size="icon-micro"
          variant="ghost"
        >
          <XIcon />
        </Button>
      </span>
    </li>
  );
}
