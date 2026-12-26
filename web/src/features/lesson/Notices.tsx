import { Button } from "@/components/ui/button";

export function StorageNotice() {
  return (
    <p role="status" className="border-b bg-[#fff3dc] px-6 py-2 text-sm">
      Your browser isn't storing data for this site, so your progress won't be saved.
    </p>
  );
}

export function UpdateNotice({ onReset, onKeep }: { onReset: () => void; onKeep: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b bg-[#fff3dc] px-6 py-2 text-sm">
      <p>This lesson has been updated since you started. Your code hasn't changed.</p>
      <Button size="xs" variant="outline" onClick={onReset}>
        Replace my code with the new version
      </Button>
      <Button size="xs" variant="ghost" onClick={onKeep}>
        Keep my code
      </Button>
    </div>
  );
}
