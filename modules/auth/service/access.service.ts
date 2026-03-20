import { api } from "@/lib/axios";
import { RequestAccessFormData } from "../schemas/request-access-schema";

export const AccessService = {

    async requestAccess(payload: RequestAccessFormData) {
        const { data } = await api.post("/request-access", payload)
        return data;
    }
}