import { describe, expect, it } from "vitest"
import { validateChangePassword } from "./validation"

describe("validateChangePassword", () => {
  it("requires all fields and reports mismatched confirmation", () => {
    expect(
      validateChangePassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }),
    ).toEqual({
      currentPassword: "Enter your current password.",
      newPassword: "Enter a new password.",
      confirmPassword: "Confirm your new password.",
    })

    expect(
      validateChangePassword({
        currentPassword: "Current-password-1!",
        newPassword: "Strong-password-2!",
        confirmPassword: "Different-password-3!",
      }).confirmPassword,
    ).toBe("Passwords don't match.")
  })

  it("enforces length, character classes, and a different current password", () => {
    const currentPassword = "Current-password-1!"
    const invalidPasswords = [
      "Short-1!",
      "lowercase-password-1!",
      "UPPERCASE-PASSWORD-1!",
      "NoNumber-Password!",
      "NoSpecialPassword1",
      "Strong-password-2!".repeat(8),
      currentPassword,
    ]

    for (const newPassword of invalidPasswords) {
      expect(
        validateChangePassword({
          currentPassword,
          newPassword,
          confirmPassword: newPassword,
        }).newPassword,
      ).toBe("Password doesn't meet every requirement.")
    }

    expect(
      validateChangePassword({
        currentPassword,
        newPassword: "Strong-password-2!",
        confirmPassword: "Strong-password-2!",
      }),
    ).toEqual({})
  })
})
