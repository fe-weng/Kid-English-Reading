import React, {useMemo, useState} from 'react';
import {VOCABULARY_CARDS} from '../data/vocabulary';
import {assetUrl} from '../utils/assetPath';

interface WordIllustrationProps {
  wordId: string;
  className?: string;
}

const CARD_IMAGE_IDS = new Set([
  'lion',
  'elephant',
  'giraffe',
  'penguin',
  'butterfly',
  'octopus',
  'strawberry',
  'watermelon',
  'croissant',
  'avocado',
  'pineapple',
  'pancake',
  'rocket',
  'rainbow',
  'volcano',
  'telescope',
  'comet',
  'glacier',
  'backpack',
  'umbrella',
  'bicycle',
  'compass',
  'lantern',
  'microscope',
  'violin',
  'skateboard',
  'basketball',
  'xylophone',
  'trophy',
  'surfboard',
]);

export const WordIllustration: React.FC<WordIllustrationProps> = ({
  wordId,
  className = 'w-full h-full',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const cardInfo = useMemo(
    () => VOCABULARY_CARDS.find((c) => c.id === wordId),
    [wordId]
  );

  const hasAsset = CARD_IMAGE_IDS.has(wordId);
  const src = hasAsset ? assetUrl(`src/assets/images/cards/${wordId}.jpg`) : '';
  const altText = cardInfo
    ? `${cardInfo.word}（${cardInfo.chinese}）立体绘本卡片插图`
    : `${wordId} 单词卡片插图`;

  if (!hasAsset || imgFailed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-white to-amber-50 p-3 text-center ${className}`}
      >
        <span className="font-display text-xl font-bold text-slate-800">
          {cardInfo?.word ?? wordId}
        </span>
        {cardInfo && (
          <span className="mt-1 text-xs font-medium text-slate-500">
            {cardInfo.chinese}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={altText}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};
