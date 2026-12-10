using System.Linq.Expressions;

namespace Data.Interfaces
{
  public interface IRepository<T, I>
  {
    Task CreateAsync(T entity);
    Task UpdateAsync(T entity);
    Task DeleteAsync(I id);
    Task<IEnumerable<T>> GetAsync(Expression<Func<T, bool>>? predicate = null);
  }
}
