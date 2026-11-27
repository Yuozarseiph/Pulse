import { describe, it, expect, vi } from "vitest";
import { toast, subscribeToast } from "./toast";

describe("سیستم Toast", () => {
  it("باید مشترکین را هنگام ارسال پیام مطلع کند", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToast(listener);

    toast("عملیات موفق", "success");

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "عملیات موفق",
        variant: "success",
      }),
    );

    unsubscribe();
  });
});
