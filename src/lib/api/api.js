
import axios from "axios";
import Cookies from "js-cookie";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

const request = axios.create({
    baseURL: apiBaseUrl,
    withCredentials: true,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
    },
});

/**
 * REQUEST INTERCEPTOR
 */
request.interceptors.request.use(
    (config) => {
        const token = Cookies.get("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;

        }

        return config;
    },
    (error) => Promise.reject(error)
);

/**
 * RESPONSE INTERCEPTOR
 */
request.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        // Access token expired
        if (
            error.response?.status === 401 &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true;

            try {
                const { data } = await axios.post(
                    `${apiBaseUrl}/api/auth/refresh`, {},

                    {
                        withCredentials: true,
                    }
                );

                const newToken = data.access_token;

                Cookies.set("token", newToken, {
                    secure: true,
                    sameSite: "Strict",
                });

                originalRequest.headers.Authorization =
                    `Bearer ${newToken}`;

                return request(originalRequest);
            } catch (refreshError) {
                // Cookies.remove("token");
                Cookies.remove("refreshToken");

                localStorage.clear();

                if (error.response?.status === 401) {

                    // window.location.href = "/auth/login";
                }


                return Promise.reject(refreshError);
            }
        }

        // Forbidden
        if (error.response?.status === 403) {
            console.error("Permission denied");
        }

        // Server error
        if (error.response?.status >= 500) {
            console.error("Server error");
        }

        return Promise.reject(error);
    }
);

export default request;