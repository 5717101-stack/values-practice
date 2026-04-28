import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useI18n } from '../i18n/context';

interface RankItem {
  id: string;
  name: string;
  description: string;
}

interface DragRankListProps {
  items: RankItem[];
  onReorder: (newOrder: string[]) => void;
}

function SortableItem({ item, index }: { item: RankItem; index: number }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        flex items-center gap-3 rounded-xl border-2 bg-white p-3 transition-shadow sm:gap-4 sm:p-4
        ${isDragging ? 'z-50 border-sage-400 shadow-xl' : 'border-warm-200 shadow-sm'}
      `}
      {...attributes}
      {...listeners}
    >
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-sage-100 text-base font-bold text-sage-600 sm:h-10 sm:w-10 sm:text-lg">
        {index + 1}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-warm-600 sm:text-base">{item.name}</div>
        <div className="text-xs text-warm-400 sm:text-sm">{item.description}</div>
      </div>
      <div className="flex-shrink-0 cursor-grab text-warm-300 active:cursor-grabbing">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" className="sm:h-5 sm:w-5">
          <circle cx="7" cy="4" r="1.5" />
          <circle cx="13" cy="4" r="1.5" />
          <circle cx="7" cy="10" r="1.5" />
          <circle cx="13" cy="10" r="1.5" />
          <circle cx="7" cy="16" r="1.5" />
          <circle cx="13" cy="16" r="1.5" />
        </svg>
      </div>
    </div>
  );
}

export function DragRankList({ items, onReorder }: DragRankListProps) {
  const { t } = useI18n();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      const newItems = arrayMove(items, oldIndex, newIndex);
      onReorder(newItems.map((i) => i.id));
    }
  }

  return (
    <div>
      <p className="mb-3 text-center text-xs text-warm-400 sm:text-sm">{t.app.dragToRank}</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2.5 sm:space-y-3">
            {items.map((item, index) => (
              <SortableItem key={item.id} item={item} index={index} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
