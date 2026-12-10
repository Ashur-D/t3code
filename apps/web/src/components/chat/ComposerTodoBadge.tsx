import { useGT } from "gt-react";
import { ListTodoIcon } from "lucide-react";
import { memo } from "react";

import { ComposerBanner } from "./ComposerBanner";

/**
 * The to-do list's shoulder tab on the composer: a quick way in while a
 * prompt is being written. It mirrors the stash badge and stays hidden until
 * there is something to show.
 */
export const ComposerTodoBadge = memo(function ComposerTodoBadge(props: {
  count: number;
  onOpen: () => void;
}) {
  const gt = useGT();
  if (props.count === 0) return null;

  return (
    <ComposerBanner.Root density="comfortable" width="content" data-composer-shoulder-tab>
      <ComposerBanner.Row
        aria-label={gt`To-dos, ${{ count: props.count }} open`}
        className="text-muted-foreground transition-colors duration-200 hover:text-foreground"
        data-todo-badge="true"
        onClick={props.onOpen}
        onPointerDown={(event) => event.preventDefault()}
        render={<button type="button" />}
      >
        <ComposerBanner.Icon>
          <ListTodoIcon />
        </ComposerBanner.Icon>
        <ComposerBanner.Content>{gt`To-dos`}</ComposerBanner.Content>
        <ComposerBanner.Actions>
          <ComposerBanner.Count>{props.count}</ComposerBanner.Count>
        </ComposerBanner.Actions>
      </ComposerBanner.Row>
    </ComposerBanner.Root>
  );
});
