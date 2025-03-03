import { compact } from "../../../Utils/Compact";
import timeAgo from "../../../Utils/TimeAgo";

function DescriptionBox({video}) {
  const { views, date, description } = video;


  return(
    <div className="bg-body-secondary text-start rounded px-3 py-2">
        <div className="fw-bold mb-2">
          {compact(views)} views {timeAgo(date)}
        </div>
        <div className="text-start">
          {description}
        </div>
    </div>
  );
}

export default DescriptionBox;
