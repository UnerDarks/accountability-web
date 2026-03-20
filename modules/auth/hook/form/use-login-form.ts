import { useForm } from "react-hook-form"
import { LoginFormData, loginSchema } from "../../schemas/login-schema"
import { zodResolver } from "@hookform/resolvers/zod"

export const useLoginForm = () => {
    const form = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
            rememberMe: false,
        },
    });

    return form;
}