import { useNavigate, useParams } from "react-router";
import styles from "./index.module.scss";
import DragDownPanel from "./components/DragDownPanel";
import { useEffect, useRef, useState } from "react";
import { fetchChannelById } from "@/apis/channelApi";
import type { Channel } from "@/types";
// import channelImage from "@/assets/默认频道图片.jpg";
import channelImage from "@/assets/saturn (2).svg";
import MainContainer from "../MainContainer";
import { getSwatchesSync } from 'colorthief';
import SearchInput from "@/components/SearchInput";
const Channel = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [channelInfo, setChannelInfo] = useState<Channel | null>(null);
  useEffect(() => {
    fetchChannelById(Number(id)).then((res) => {
      setChannelInfo(res.data || null);
    })
  }, [id]);
  const imgRef = useRef<HTMLImageElement>(null);
  const [swatches, setSwatches] = useState<string>("");
  const forumInfoWrapperRef = useRef<HTMLDivElement>(null);

  return (
    <MainContainer content={
      <div className={styles.channel}>
        {/* 上栏 */}
        <div className={styles.channelTop}>
          <div className={styles.left}>
            <div className={styles.back}>
              <md-ripple />
              <svg className={styles.icon}
                onClick={() => navigate(-1)}
                viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1744" ><path d="M376.235 512l356.382-356.382c15.621-15.621 15.621-40.948 0-56.568-15.621-15.621-40.947-15.621-56.568 0L291.383 483.716c-15.621 15.621-15.621 40.947 0 56.568L676.049 924.95c15.621 15.621 40.947 15.621 56.568 0s15.621-40.947 0-56.568L376.235 512z" p-id="1745"></path></svg>
            </div>
            <div className={styles.channelSimpleInfo}>
              <img className={styles.channelImage} src={channelInfo?.imageUrl || channelImage} alt={channelInfo?.channelname} onLoad={() => {
                if (imgRef.current) {
                  const swatches = getSwatchesSync(imgRef.current);
                  if (swatches?.Muted?.color?.css()) {
                    setSwatches(swatches.Muted.color.css());
                  }
                }
              }} />
              <div className={styles.channelName}>{channelInfo?.channelname + "频道"}</div>

            </div>

          </div>
          <div className={styles.right}></div>
        </div>
        {/* 头像区域 */}
        <div className={styles.headPicArea}>
          <div className={styles.forumInfoWrapper} style={{ backgroundColor: swatches }} ref={forumInfoWrapperRef}>
            <div className={styles.forumInfo}>
              <img className={styles.forumAvatar} src={channelInfo?.imageUrl || channelImage} alt={channelInfo?.channelname} ref={imgRef} />
              <div className={styles.forumDesc}>
                <div className={styles.forumName}>{channelInfo?.channelname}</div>
                <div className={styles.forumData}>
                  <span>关注<span>{channelInfo?.userCount}</span></span>
                  <span>文章<span>{channelInfo?.articleCount}</span></span>
                </div>
              </div>
            </div>

          </div>
        </div>
        {/* 浮动面板 */}
        <DragDownPanel channelId={Number(id)} />
      </div>
    }
      sidebar={
        <div className={styles.searchInputContainer} style={{ padding: '12px 0 0 0' }}><SearchInput /></div>
      }
    />
  )
}

export default Channel