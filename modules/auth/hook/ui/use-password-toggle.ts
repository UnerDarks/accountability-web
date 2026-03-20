import { useState } from "react";

export function usePasswordToggle() {
    const [visible, setVisible] = useState<boolean>(false)

    return {
        type: visible ? "text" : "password",
        visible,
        toggle: () => setVisible(v => !v) 
    }
}