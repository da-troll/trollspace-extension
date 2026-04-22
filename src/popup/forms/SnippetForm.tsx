import { useEffect, useState } from "react";
import { Field, Select } from "../components/ui";
import {
  getLastSnippetType,
  setLastSnippetType,
  type SnippetSubType,
} from "../../lib/storage";
import { CodeSnippetForm } from "./CodeSnippetForm";
import { NuggetForm } from "./NuggetForm";
import { IdeaForm } from "./IdeaForm";
import { TodoForm } from "./TodoForm";
import { TodoAppendForm } from "./TodoAppendForm";

const OPTIONS: { value: SnippetSubType; label: string }[] = [
  { value: "code", label: "Code snippet" },
  { value: "nugget", label: "Nugget" },
  { value: "idea", label: "Idea" },
  { value: "todo", label: "Todo" },
  { value: "append", label: "Append to todo" },
];

export function SnippetForm({
  onSuccess,
}: {
  onSuccess: (label: string) => void;
}) {
  const [type, setType] = useState<SnippetSubType>("code");

  useEffect(() => {
    void getLastSnippetType().then(setType);
  }, []);

  const handleChange = (next: SnippetSubType) => {
    setType(next);
    void setLastSnippetType(next);
  };

  return (
    <div>
      <Field label="Save as">
        <Select
          value={type}
          onChange={(e) => handleChange(e.target.value as SnippetSubType)}
        >
          {OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
      {type === "code" && <CodeSnippetForm onSuccess={() => onSuccess("Snippet")} />}
      {type === "nugget" && <NuggetForm onSuccess={() => onSuccess("Nugget")} />}
      {type === "idea" && <IdeaForm onSuccess={() => onSuccess("Idea")} />}
      {type === "todo" && <TodoForm onSuccess={() => onSuccess("Todo")} />}
      {type === "append" && (
        <TodoAppendForm onSuccess={() => onSuccess("Item appended")} />
      )}
    </div>
  );
}
