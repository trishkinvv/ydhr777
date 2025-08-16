import React, { useState, useRef } from 'react';
import { MapContainer, TileLayer, Rectangle, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import * as L from 'leaflet';
import Modal from 'react-modal';

Modal.setAppElement('#root');

const MapComponent: React.FC = () => {
  const [bounds, setBounds] = useState<L.LatLngBounds | null>(null);
  const [startPoint, setStartPoint] = useState<L.LatLngTuple | null>(null);
  const [endPoint, setEndPoint] = useState<L.LatLngTuple | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const mapRef = useRef<any>(null);

  const closeModal = () => {
    setModalIsOpen(false);
    setBounds(null);
    setStartPoint(null);
    setEndPoint(null);
  };

  const MapEvents = () => {
    useMapEvents({
      mousedown(e) {
        setIsDrawing(true);
        const point: L.LatLngTuple = [e.latlng.lat, e.latlng.lng];
        setStartPoint(point);
        setEndPoint(point);
      },
      mousemove(e) {
        if (isDrawing && startPoint) {
          const point: L.LatLngTuple = [e.latlng.lat, e.latlng.lng];
          setEndPoint(point);
        }
      },
      mouseup() {
        if (isDrawing && startPoint && endPoint) {
          setIsDrawing(false);
          
          const sw: L.LatLngTuple = [
            Math.min(startPoint[0], endPoint[0]),
            Math.min(startPoint[1], endPoint[1])
          ];
          
          const ne: L.LatLngTuple = [
            Math.max(startPoint[0], endPoint[0]),
            Math.max(startPoint[1], endPoint[1])
          ];
          
          const newBounds = new L.LatLngBounds(sw, ne);
          setBounds(newBounds);
          setModalIsOpen(true);
        }
      },
      // Исправленный обработчик
      mouseout(e: L.LeafletMouseEvent) {
        if (isDrawing) {
          setIsDrawing(false);
          setStartPoint(null);
          setEndPoint(null);
        }
      }
    });
    return null;
  };

  return (
    <div style={{ height: '100vh', width: '100%' }}>
      <MapContainer
        ref={mapRef}
        center={[55.7558, 37.6173]}
        zoom={10}
        style={{ height: '100%', width: '100%' }}
        doubleClickZoom={false}
        dragging={!isDrawing}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <MapEvents />
        
        {startPoint && endPoint && (
          <Rectangle 
            bounds={[startPoint, endPoint]}
            pathOptions={{ color: 'blue', fillOpacity: 0.2 }}
          />
        )}
      </MapContainer>

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        contentLabel="Координаты области"
        style={{
          content: {
            top: '50%',
            left: '50%',
            right: 'auto',
            bottom: 'auto',
            marginRight: '-50%',
            transform: 'translate(-50%, -50%)',
            padding: '20px',
            borderRadius: '8px',
            maxWidth: '500px',
            width: '90%',
            zIndex: 1000
          },
          overlay: {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999
          }
        }}
      >
        <h2 style={{ marginTop: 0 }}>Координаты выделенной области</h2>
        
        {bounds && (
          <div>
            <p><strong>Северо-запад:</strong> 
              {bounds.getNorthWest().lat.toFixed(6)}, {bounds.getNorthWest().lng.toFixed(6)}
            </p>
            <p><strong>Северо-восток:</strong> 
              {bounds.getNorthEast().lat.toFixed(6)}, {bounds.getNorthEast().lng.toFixed(6)}
            </p>
            <p><strong>Юго-запад:</strong> 
              {bounds.getSouthWest().lat.toFixed(6)}, {bounds.getSouthWest().lng.toFixed(6)}
            </p>
            <p><strong>Юго-восток:</strong> 
              {bounds.getSouthEast().lat.toFixed(6)}, {bounds.getSouthEast().lng.toFixed(6)}
            </p>
            
            <div style={{ marginTop: '20px', backgroundColor: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
              <h4>В формате GeoJSON:</h4>
              <pre style={{ whiteSpace: 'pre-wrap' }}>
                {JSON.stringify({
                  type: "Polygon",
                  coordinates: [[
                    [bounds.getSouthWest().lng, bounds.getSouthWest().lat],
                    [bounds.getSouthEast().lng, bounds.getSouthEast().lat],
                    [bounds.getNorthEast().lng, bounds.getNorthEast().lat],
                    [bounds.getNorthWest().lng, bounds.getNorthWest().lat],
                    [bounds.getSouthWest().lng, bounds.getSouthWest().lat]
                  ]]
                }, null, 2)}
              </pre>
            </div>
          </div>
        )}
        
        <button 
          onClick={closeModal} 
          style={{ 
            marginTop: '20px', 
            padding: '8px 16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Закрыть
        </button>
      </Modal>
    </div>
  );
};

export default MapComponent;