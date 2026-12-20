/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { getDefaultDashboardRoute, isValidRedirectForRole, UserRole } from "@/lib/axios/authUtils";
import { httpClient } from "@/lib/axios/httpClient";
import { setTokenInCookies } from "@/lib/tokenUtils";
import { getUserInfo } from "@/services/auth.service";
import { ApiErrorResponse } from "@/types/api.types";
import { ILoginResponse } from "@/types/auth.types";

import { ILoginPayload, loginZodSchema } from "@/zod/auth.validation";
import { redirect } from "next/navigation";

type LoginPayload = ILoginResponse & {
    data?: unknown;
    sessionToken?: string;
    tokens?: {
        accessToken?: string;
        refreshToken?: string;
        token?: string;
    };
};

const findLoginValues = (value: unknown): {
    accessToken?: string;
    refreshToken?: string;
    sessionToken?: string;
    token?: string;
    user?: LoginPayload["user"];
} => {
    if (!value || typeof value !== "object") {
        return {};
    }

    const payload = value as LoginPayload;
    const nested = findLoginValues(payload.data);
    const nestedTokens = findLoginValues(payload.tokens);

    return {
        accessToken:
            payload.accessToken ??
            nested.accessToken ??
            nestedTokens.accessToken,
        refreshToken:
            payload.refreshToken ??
            nested.refreshToken ??
            nestedTokens.refreshToken,
        sessionToken:
            payload.sessionToken ??
            payload.token ??
            nested.sessionToken ??
            nested.token ??
            nestedTokens.sessionToken ??
            nestedTokens.token,
        token: payload.token ?? nested.token,
        user: payload.user ?? nested.user,
    };
};

export const loginAction = async (payload : ILoginPayload , redirectPath? : string) : Promise<ILoginResponse | ApiErrorResponse> =>{
   
    const parsedPayload = loginZodSchema.safeParse(payload);

    if(!parsedPayload.success){
        const firstError = parsedPayload.error.issues[0].message || "Invalid input";
        return {
            success: false,
            message: firstError,
        }
    }
    try {

        const response = await httpClient.post<ILoginResponse>("/auth/login", parsedPayload.data);
        const {
            accessToken,
            refreshToken,
            sessionToken,
            user,
        } = findLoginValues(response.data);

        if (!accessToken || !refreshToken) {
            return {
                success: false,
                message: "Login failed: Authentication tokens were not returned.",
            };
        }

        await setTokenInCookies("accessToken", accessToken);
        await setTokenInCookies("refreshToken", refreshToken);
        if (sessionToken) {
            await setTokenInCookies(
                "better-auth.session_token",
                sessionToken,
                24 * 60 * 60,
            );
        }

        const profile = user
            ? {
                role: user.role,
                emailVerified: user.emailVerified,
                needPasswordChange: user.needPasswordChange,
                email: user.email,
            }
            : await getUserInfo();

        if (!profile) {
            return {
                success: false,
                message: "Login failed: User profile was not returned.",
            };
        }

        const {
            role,
            emailVerified,
            needPasswordChange,
            email,
        } = profile;

        // if(!emailVerified){
        //     redirect("/verify-email");
        // }else 
            
            if(needPasswordChange){
            redirect(`/reset-password?email=${email}`)
        }else{
            const targetPath = redirectPath && isValidRedirectForRole(redirectPath, role as UserRole) ? redirectPath : getDefaultDashboardRoute(role as UserRole);
            redirect(targetPath);
        }
        
    } catch (error : any) {
    if(error && typeof error === "object" && "digest" in error && typeof error.digest === "string" && error.digest.startsWith("NEXT_REDIRECT")){
        throw error;
    }
        return {
            success: false,
            message: `Login failed: ${error.message}`,
        }
    }
}