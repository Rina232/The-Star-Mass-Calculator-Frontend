import { useEffect, useRef, useState, type FC, type SyntheticEvent } from "react";
import { Button } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HeartIcon } from "../components/HeartIcon";
import { MediaImage } from "../components/MediaImage";
import { DEFAULT_VIDEO_URL } from "../constants";
import { getFeedStarClass, likeStarClass } from "../slices/feedSlice";
import { ROUTES } from "../Routes";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { formatAstroNumber } from "../utils/formatAstroNumber";
import { resolveImageUrl, resolveVideoUrl } from "../utils/media";

export const FeedPage: FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { current: starClass, notFound, sessionReady } = useAppSelector((state) => state.feed);
    const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
    const [expanded, setExpanded] = useState(false);
    const loadedByNextId = useRef<number | null>(null);

    useEffect(() => {
        if (!sessionReady) {
            return;
        }
        const numericId = id ? Number(id) : undefined;
        if (numericId !== undefined && loadedByNextId.current === numericId) {
            loadedByNextId.current = null;
            return;
        }
        dispatch(getFeedStarClass({ id: numericId }));
    }, [dispatch, id, sessionReady]);

    useEffect(() => {
        setExpanded(false);
        document.title = starClass ? `Лента - ${starClass.title}` : "Лента";
    }, [starClass]);

    const handleNext = async () => {
        if (!starClass) {
            return;
        }
        try {
            const next = await dispatch(getFeedStarClass({ id: starClass.id, next: true })).unwrap();
            loadedByNextId.current = next.id;
            navigate(`${ROUTES.FEED}/${next.id}`);
        } catch {
            return;
        }
    };

    const handleLike = () => {
        if (!starClass) {
            return;
        }
        dispatch(likeStarClass({ id: starClass.id, like: starClass.isLiked === 1 ? 0 : 1 }));
    };

    const handleVideoError = (event: SyntheticEvent<HTMLVideoElement>) => {
        const video = event.currentTarget;
        if (!video.src.endsWith(DEFAULT_VIDEO_URL)) {
            video.src = DEFAULT_VIDEO_URL;
            video.load();
            video.play().catch(() => undefined);
        }
    };

    if (!starClass) {
        if (!notFound) {
            return <section className="feed-screen" />;
        }
        return (
            <section className="empty-screen">
                <p>Спектральный класс не найден.</p>
                <Link to={ROUTES.CATALOG} className="btn btn-gold">
                    В каталог
                </Link>
            </section>
        );
    }

    const imageUrl = resolveImageUrl(starClass.imageUrl);
    const videoUrl = resolveVideoUrl(starClass.videoUrl);
    const liked = starClass.isLiked === 1;

    return (
        <section className="feed-screen">
            <div className="feed-stage">
                <video
                    key={`video-${starClass.id}`}
                    className="feed-video"
                    src={videoUrl}
                    poster={imageUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    onError={handleVideoError}
                />

                {starClass.feedPosition !== undefined && starClass.feedSize !== undefined && (
                    <div className="feed-counter">
                        <span className="feed-counter-position">
                            {starClass.feedPosition} / {starClass.feedSize}
                        </span>
                        {starClass.feedBatch !== undefined && (
                            <span className="feed-counter-batch">набор {starClass.feedBatch}</span>
                        )}
                    </div>
                )}

                <MediaImage key={`poster-${starClass.id}`} className="feed-poster" src={starClass.imageUrl} alt={starClass.title} />

                <div className="feed-overlay-actions">
                    <button
                        type="button"
                        className={liked ? "like-badge like-btn like-active" : "like-badge like-btn"}
                        aria-label={liked ? "Убрать лайк" : "Поставить лайк"}
                        disabled={!isAuthenticated}
                        onClick={handleLike}
                    >
                        <HeartIcon filled={liked} />
                    </button>
                    <span className="icon-desc">{starClass.likeCount}</span>

                    <div className="icon-badge">M⨀</div>
                    <span className="icon-desc">{formatAstroNumber(starClass.mass)}</span>

                    <div className="icon-badge">L⨀</div>
                    <span className="icon-desc">{formatAstroNumber(starClass.luminosity)}</span>

                    <Button className="btn-icon" aria-label="Следующий" onClick={handleNext}>
                        <svg width="22" height="22" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                            <path
                                d="M24 10V38M10 24L24 38L38 24"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </Button>
                </div>

                <div className="feed-bottom-gradient">
                    <h1 className="feed-title">{starClass.title}</h1>
                    <p className={expanded ? "feed-desc feed-desc-open" : "feed-desc"}>{starClass.description ?? ""}</p>
                    <Button variant="link" className="desc-toggle" onClick={() => setExpanded((value) => !value)}>
                        {expanded ? "свернуть" : "ещё…"}
                    </Button>
                </div>
            </div>
        </section>
    );
};
