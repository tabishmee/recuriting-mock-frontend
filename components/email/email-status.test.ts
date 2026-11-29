import { describe, expect, it } from "vitest";
import { RECIPIENT_STATUSES } from "@/lib/schemas/email-api";
import { emailStatusLabel, emailStatusTone } from "./email-status";

describe("emailStatusTone", () => {
  it("shows outcomes in their own tones", () => {
    expect(emailStatusTone("responded")).toBe("strong");
    expect(emailStatusTone("opened")).toBe("accent");
    expect(emailStatusTone("clicked")).toBe("accent");
    expect(emailStatusTone("bounced")).toBe("danger");
    expect(emailStatusTone("failed")).toBe("danger");
    expect(emailStatusTone("blocked")).toBe("possible");
    expect(emailStatusTone("cancelled")).toBe("ncq");
  });

  it("treats in-flight and unknown statuses as waiting", () => {
    expect(emailStatusTone("queued")).toBe("outline");
    expect(emailStatusTone("sending")).toBe("outline");
    expect(emailStatusTone("something-new")).toBe("outline");
  });

  it("labels every recipient status", () => {
    for (const status of RECIPIENT_STATUSES) expect(emailStatusLabel(status)).not.toBe(status);
    expect(emailStatusLabel("queued")).toBe("Sending");
  });
});
