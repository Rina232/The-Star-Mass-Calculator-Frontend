import { Api } from "./Api";
import { mockOnlyConfig } from "./mockOnly";

export const api = new Api({ withCredentials: true, ...mockOnlyConfig });
