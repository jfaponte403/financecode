import { useState } from 'react';
import type { ChangeEvent, DragEvent, ReactElement } from 'react';
import type { Translations } from '../i18n/translations';

type Props = {
  onFile: (file: File) => void;
  t: Translations;
};

export function CsvUploader({ onFile, t }: Props): ReactElement {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onFile(file);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (file) onFile(file);
    event.target.value = '';
  };

  return (
    <div
      data-testid="csv-dropzone"
      className={`dropzone${isDragging ? ' dropzone--active' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <p className="dropzone__title">{t.dropzoneTitle}</p>
      <p className="dropzone__hint">{t.dropzoneHint}</p>
      <input
        id="csv-file-input"
        className="visually-hidden"
        type="file"
        accept=".csv,text/csv"
        aria-label={t.uploadCsvAria}
        onChange={handleChange}
      />
      <label htmlFor="csv-file-input" className="dropzone__button">
        {t.chooseCsv}
      </label>
    </div>
  );
}
