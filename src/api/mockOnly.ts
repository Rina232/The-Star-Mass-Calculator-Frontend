import { AxiosError, type AxiosAdapter, type CreateAxiosDefaults } from "axios";
import { IS_MOCK_ONLY } from "../constants";

const mockOnlyAdapter: AxiosAdapter = (config) =>
    Promise.reject(new AxiosError("Бэкенд недоступен на GitHub Pages", AxiosError.ERR_NETWORK, config));

export const mockOnlyConfig: Pick<CreateAxiosDefaults, "adapter"> = IS_MOCK_ONLY ? { adapter: mockOnlyAdapter } : {};
