import { readFileSync } from "node:fs";
import { useState } from "react";
import { Action, ActionPanel, Icon, List } from "@vicinae/api";

type Notification = { time: number; app: string; title: string; body: string };

// Written by notification-logger.sh; the runtime dir is cleared on logout/reboot.
const LOG = `${process.env.XDG_RUNTIME_DIR}/notification-history.jsonl`;

function load(): Notification[] | null {
  let text: string;
  try {
    text = readFileSync(LOG, "utf8");
  } catch {
    return null; // logger not running (yet)
  }
  return text
    .split("\n")
    .flatMap((line) => {
      try {
        return line ? [JSON.parse(line) as Notification] : [];
      } catch {
        return []; // half-written last line
      }
    })
    .reverse();
}

// Notification bodies may contain simple markup (<b>, <a href>, entities).
const plain = (s: string) =>
  s
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&amp;/g, "&");

const when = (ms: number) => {
  const d = new Date(ms);
  const today = d.toDateString() === new Date().toDateString();
  return today ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : d.toLocaleString([], { dateStyle: "short", timeStyle: "short" });
};

export default function History() {
  const [items] = useState(load);

  if (!items?.length) {
    return (
      <List>
        <List.EmptyView
          icon={Icon.BellDisabled}
          title={items ? "No notifications since login" : "Notification logger is not running"}
          description={items ? undefined : "systemctl --user enable --now notification-logger.service"}
        />
      </List>
    );
  }

  return (
    <List isShowingDetail searchBarPlaceholder="Search notifications...">
      {items.map((n, i) => {
        const title = plain(n.title) || n.app;
        const body = plain(n.body);
        return (
          <List.Item
            key={i}
            icon={Icon.Bell}
            title={title}
            keywords={[n.app, body]}
            accessories={[{ text: when(n.time) }]}
            detail={
              <List.Item.Detail
                markdown={`## ${title}\n\n${body}`}
                metadata={
                  <List.Item.Detail.Metadata>
                    <List.Item.Detail.Metadata.Label title="App" text={n.app || "unknown"} />
                    <List.Item.Detail.Metadata.Label title="Received" text={new Date(n.time).toLocaleString()} />
                  </List.Item.Detail.Metadata>
                }
              />
            }
            actions={
              <ActionPanel>
                <Action.CopyToClipboard title="Copy Body" content={body} />
                <Action.CopyToClipboard title="Copy Title and Body" content={`${title}\n${body}`} />
              </ActionPanel>
            }
          />
        );
      })}
    </List>
  );
}
