import { useEffect } from "react";
import { useMap } from "react-leaflet";

interface ZoomHandlerProps {
  onZoomChange: (zoom: number) => void;
}

const ZoomHandler: React.FC<ZoomHandlerProps> = ({ onZoomChange }) => {
  const map = useMap();

  useEffect(() => {
    const handleZoom = () => {
      onZoomChange(map.getZoom());
    };

    map.on("zoomend", handleZoom);
    handleZoom();

    return () => {
      map.off("zoomend", handleZoom);
    };
  }, [map, onZoomChange]);

  // Zwinięcie menu zmienia szerokość mapy bez zmiany rozmiaru okna.
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
};

export default ZoomHandler;
