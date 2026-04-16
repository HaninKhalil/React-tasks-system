import { useParams } from 'react-router-dom';
import CreateTask from './CreateTask';

export default function EditTask() {
    const { id } = useParams();
    return <CreateTask editTaskId={id} />;
}