import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api";
import type { FeedSessionResponseDto, FeedStarClassResponseDto, StarClassResponseDto } from "../api/Api";
import {
    getFirstPublishedStarClass,
    getNextPublishedStarClass,
    getPublishedStarClassById,
} from "../modules/starClassesMock";
import { loggedOut } from "../store/sessionActions";
import { getErrorMessage, isBackendUnavailable } from "../utils/errors";
import { setUser } from "./userSlice";
import type { UserState } from "./userSlice";

interface FeedState {
    session: FeedSessionResponseDto | null;
    sessionLoading: boolean;
    sessionReady: boolean;
    current: FeedStarClassResponseDto | null;
    notFound: boolean;
    error: string | null;
}

interface ThunkState {
    user: UserState;
}

interface FeedRequest {
    id?: number;
    next?: boolean;
}

const initialState: FeedState = {
    session: null,
    sessionLoading: false,
    sessionReady: false,
    current: null,
    notFound: false,
    error: null,
};

export const initFeedSession = createAsyncThunk<
    FeedSessionResponseDto,
    void,
    { state: { feed: FeedState }; rejectValue: string }
>(
    "feed/initFeedSession",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.starClasses.createFeedSession();
            return response.data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Не удалось сформировать ленту"));
        }
    },
    {
        condition: (_, { getState }) => !getState().feed.sessionLoading,
    },
);

export const getFeedStarClass = createAsyncThunk<
    FeedStarClassResponseDto,
    FeedRequest,
    { state: ThunkState; rejectValue: string }
>("feed/getFeedStarClass", async ({ id, next }, { getState, rejectWithValue }) => {
    try {
        const response = await api.starClasses.getFeedStarClass({ id, next: next ? true : undefined });
        return response.data;
    } catch (error) {
        if (!getState().user.isAuthenticated && isBackendUnavailable(error)) {
            const mock =
                id === undefined
                    ? getFirstPublishedStarClass()
                    : next
                      ? getNextPublishedStarClass(id)
                      : getPublishedStarClassById(id);
            if (mock) {
                return mock;
            }
        }
        return rejectWithValue(getErrorMessage(error, "Не удалось загрузить спектральный класс"));
    }
});

export const likeStarClass = createAsyncThunk<
    StarClassResponseDto,
    { id: number; like: 0 | 1 },
    { rejectValue: string }
>("feed/likeStarClass", async ({ id, like }, { rejectWithValue }) => {
    try {
        const response = await api.starClasses.setStarClassLike(id, { like });
        return response.data;
    } catch (error) {
        return rejectWithValue(getErrorMessage(error, "Не удалось поставить лайк"));
    }
});

const feedSlice = createSlice({
    name: "feed",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(initFeedSession.pending, (state) => {
                state.sessionLoading = true;
                state.sessionReady = false;
            })
            .addCase(initFeedSession.fulfilled, (state, action) => {
                state.session = action.payload;
                state.sessionLoading = false;
                state.sessionReady = true;
            })
            .addCase(initFeedSession.rejected, (state, action) => {
                if (action.meta.condition) {
                    return;
                }
                state.session = null;
                state.sessionLoading = false;
                state.sessionReady = true;
            })
            .addCase(getFeedStarClass.pending, (state) => {
                state.error = null;
            })
            .addCase(getFeedStarClass.fulfilled, (state, action) => {
                state.current = action.payload;
                state.notFound = false;
            })
            .addCase(getFeedStarClass.rejected, (state, action) => {
                state.current = null;
                state.notFound = true;
                state.error = action.payload ?? "Ошибка при загрузке данных";
            })
            .addCase(likeStarClass.fulfilled, (state, action) => {
                if (state.current) {
                    state.current = {
                        ...state.current,
                        ...action.payload,
                        isLiked: action.payload.isLiked ?? action.meta.arg.like,
                    };
                }
            })
            .addCase(likeStarClass.rejected, (state, action) => {
                state.error = action.payload ?? "Ошибка при установке лайка";
            })
            .addCase(setUser, () => initialState)
            .addCase(loggedOut, () => initialState);
    },
});

export default feedSlice.reducer;
