import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api";
import type { StarClassPageResponseDto, StarClassResponseDto } from "../api/Api";
import { CATALOG_PAGE_SIZE, MASS_MAX, MASS_MIN } from "../constants";
import { getPublishedStarClassesPage } from "../modules/starClassesMock";
import { loggedOut } from "../store/sessionActions";
import { getErrorMessage, isBackendUnavailable } from "../utils/errors";
import type { UserState } from "./userSlice";

export interface StarClassesState {
    minMass: number;
    maxMass: number;
    page: number;
    total: number;
    totalPages: number;
    queryTimeMs: number | null;
    items: StarClassResponseDto[];
    error: string | null;
}

interface ThunkState {
    user: UserState;
    starClasses: StarClassesState;
}

const initialState: StarClassesState = {
    minMass: MASS_MIN,
    maxMass: MASS_MAX,
    page: 1,
    total: 0,
    totalPages: 0,
    queryTimeMs: null,
    items: [],
    error: null,
};

export const getStarClassesList = createAsyncThunk<
    StarClassPageResponseDto,
    void,
    { state: ThunkState; rejectValue: string }
>("starClasses/getStarClassesList", async (_, { getState, rejectWithValue }) => {
    const { starClasses, user } = getState();
    const { minMass, maxMass, page } = starClasses;

    try {
        const response = await api.starClasses.getPublishedStarClasses({
            minMass: minMass > MASS_MIN ? minMass : undefined,
            maxMass: maxMass < MASS_MAX ? maxMass : undefined,
            page,
            limit: CATALOG_PAGE_SIZE,
        });
        return response.data;
    } catch (error) {
        if (!user.isAuthenticated && isBackendUnavailable(error)) {
            return getPublishedStarClassesPage(page, CATALOG_PAGE_SIZE, minMass, maxMass);
        }
        return rejectWithValue(getErrorMessage(error, "Не удалось загрузить спектральные классы"));
    }
});

export const deleteStarClass = createAsyncThunk<
    number,
    number,
    { state: ThunkState; rejectValue: string }
>("starClasses/deleteStarClass", async (id, { dispatch, rejectWithValue }) => {
    try {
        await api.starClasses.deleteStarClass(id);
    } catch (error) {
        return rejectWithValue(getErrorMessage(error, "Не удалось удалить спектральный класс"));
    }
    await dispatch(getStarClassesList());
    return id;
});

const starClassesSlice = createSlice({
    name: "starClasses",
    initialState,
    reducers: {
        setMinMass(state, action: PayloadAction<number>) {
            state.minMass = action.payload;
        },
        setMaxMass(state, action: PayloadAction<number>) {
            state.maxMass = action.payload;
        },
        setPage(state, action: PayloadAction<number>) {
            state.page = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getStarClassesList.pending, (state) => {
                state.error = null;
            })
            .addCase(getStarClassesList.fulfilled, (state, action) => {
                state.items = action.payload.items;
                state.page = action.payload.page;
                state.total = action.payload.total;
                state.totalPages = action.payload.totalPages;
                state.queryTimeMs = action.payload.queryTimeMs;
            })
            .addCase(getStarClassesList.rejected, (state, action) => {
                state.items = [];
                state.total = 0;
                state.totalPages = 0;
                state.queryTimeMs = null;
                state.error = action.payload ?? "Ошибка при загрузке данных";
            })
            .addCase(deleteStarClass.rejected, (state, action) => {
                state.error = action.payload ?? "Ошибка при удалении";
            })
            .addCase(loggedOut, () => initialState);
    },
});

export const { setMinMass, setMaxMass, setPage } = starClassesSlice.actions;
export default starClassesSlice.reducer;
